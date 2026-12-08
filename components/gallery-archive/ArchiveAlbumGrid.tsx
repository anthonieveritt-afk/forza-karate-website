'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { fullUrl, thumbUrl } from '@/lib/gallery-archive'

type Props = { slug: string; altBase: string; count: number }

/** Responsive photo grid (lazy thumbnails) with a lightbox: keyboard, swipe and a close button. */
export default function ArchiveAlbumGrid({ slug, altBase, count }: Props) {
  const [open, setOpen] = useState<number | null>(null)
  const touchX = useRef<number | null>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const numbers = Array.from({ length: count }, (_, i) => i + 1)

  const step = useCallback(
    (d: number) => setOpen((cur) => (cur === null ? cur : ((cur - 1 + d + count) % count) + 1)),
    [count],
  )
  const close = useCallback(() => {
    setOpen(null)
    lastFocus.current?.focus()
  }, [])

  useEffect(() => {
    if (open === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight') step(1)
      else if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, close, step])

  return (
    <>
      <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3" data-testid="archive-grid">
        {numbers.map((n) => (
          <li key={n}>
            <button
              type="button"
              onClick={(e) => {
                lastFocus.current = e.currentTarget
                setOpen(n)
              }}
              className="block w-full aspect-square overflow-hidden rounded-xl bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#dc2626]"
              aria-label={`Open photo ${n} of ${count}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={thumbUrl(slug, n)}
                alt={`${altBase} ${n}`}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </button>
          </li>
        ))}
      </ul>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${open} of ${count}`}
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={close}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return
            const dx = e.changedTouches[0].clientX - touchX.current
            touchX.current = null
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1)
          }}
        >
          <button
            ref={closeBtn}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              close()
            }}
            aria-label="Close photo"
            className="absolute top-4 right-4 z-10 rounded-full bg-white/15 p-3 text-white hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <X className="h-6 w-6" />
          </button>
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  step(-1)
                }}
                aria-label="Previous photo"
                className="absolute left-2 sm:left-4 z-10 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  step(1)
                }}
                aria-label="Next photo"
                className="absolute right-2 sm:right-4 z-10 rounded-full bg-white/15 p-3 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={open}
            src={fullUrl(slug, open)}
            alt={`${altBase} ${open}`}
            decoding="async"
            className="max-h-[90vh] max-w-[94vw] object-contain select-none"
            onClick={(e) => e.stopPropagation()}
          />
          {count > 1 && (
            // Warm the next photo so swiping feels instant (single request, lightbox size only).
            // eslint-disable-next-line @next/next/no-img-element
            <img src={fullUrl(slug, (open % count) + 1)} alt="" aria-hidden className="hidden" loading="lazy" />
          )}
          <p className="absolute bottom-4 left-0 right-0 text-center text-sm text-white/70">
            {open} / {count}
          </p>
        </div>
      )}
    </>
  )
}
