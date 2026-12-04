'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { retryUrl } from '@/lib/gallery-images'

/** If an image has neither loaded nor failed after this long, treat it as failed and try the next file. */
const STALL_MS = 9000

type Props = {
  /** Files to try in order (thumbnail, full copy, original). */
  sources: string[]
  alt: string
  className?: string
  /** Load straight away instead of waiting until the image scrolls near the screen. */
  eager?: boolean
  testId?: string
}

/**
 * A photo that cannot stay blank. It tries each file in `sources`, retries each once,
 * and gives up with a "Tap to retry" tile rather than an empty box.
 * Plain <img> on purpose: next/image fill + lazy loading was the cause of blank photos.
 */
export default function GalleryImage({ sources, alt, className = '', eager = true, testId }: Props) {
  const key = sources.join('|')
  const [index, setIndex] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const imgRef = useRef<HTMLImageElement>(null)
  const handled = useRef('')
  const currentSrc = sources.length > 0 ? retryUrl(sources[Math.min(index, sources.length - 1)], attempt) : ''

  // A different photo reuses this component: start again.
  useEffect(() => {
    handled.current = ''
    setIndex(0)
    setAttempt(0)
    setFailed(false)
    setLoaded(false)
  }, [key])

  const advance = useCallback(() => {
    // Error event, stall timer and the already-finished check can all fire for one file: count it once.
    if (handled.current === currentSrc) return
    handled.current = currentSrc
    setLoaded(false)
    if (attempt < 1) {
      setAttempt(attempt + 1)
      return
    }
    if (index + 1 < sources.length) {
      setIndex(index + 1)
      setAttempt(0)
      return
    }
    setFailed(true)
  }, [attempt, currentSrc, index, sources.length])

  const retryAll = () => {
    handled.current = ''
    setIndex(0)
    setAttempt(0)
    setFailed(false)
    setLoaded(false)
  }

  // Stalled request (never loads, never errors): move on.
  useEffect(() => {
    if (failed || loaded || sources.length === 0) return
    const t = window.setTimeout(() => {
      const el = imgRef.current
      if (!el || !el.complete || el.naturalWidth === 0) advance()
    }, STALL_MS)
    return () => window.clearTimeout(t)
  }, [advance, failed, loaded, sources.length, index, attempt])

  // The image may already have finished (cached) before React attached onLoad.
  useEffect(() => {
    const el = imgRef.current
    if (el && el.complete) {
      if (el.naturalWidth > 0) setLoaded(true)
      else if (el.src) advance()
    }
  }, [index, attempt, advance])

  if (sources.length === 0 || failed) {
    return (
      <span
        role="button"
        tabIndex={0}
        data-testid={testId ? `${testId}-failed` : undefined}
        onClick={(e) => {
          e.stopPropagation()
          retryAll()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            e.stopPropagation()
            retryAll()
          }
        }}
        className="absolute inset-0 flex w-full h-full items-center justify-center bg-gray-100 px-2 text-center text-xs text-gray-500 hover:bg-gray-200 cursor-pointer"
      >
        {sources.length === 0 ? 'No photo' : 'Photo unavailable. Tap to retry'}
      </span>
    )
  }

  const src = currentSrc
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={src}
      ref={imgRef}
      src={src}
      alt={alt}
      data-testid={testId}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={advance}
      className={className}
    />
  )
}
