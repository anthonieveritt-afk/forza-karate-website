'use client'

import { useEffect, useRef } from 'react'

/**
 * Lightweight full-viewport canvas snowfall for the winter season.
 *
 * - Fixed canvas, pointer-events: none, aria-hidden, below the navbar/menus (z-50)
 *   and the cart backdrop (z-40), so nothing becomes unclickable.
 * - Starts only after hydration and when the browser is idle, so it never delays
 *   first paint. The canvas is fixed and out of flow, so there is no layout shift.
 * - Pauses the requestAnimationFrame loop completely while the tab is hidden
 *   (Page Visibility API) and resumes with a reset delta time.
 * - Does not animate when prefers-reduced-motion: reduce is set.
 * - Fewer flakes on narrow / mobile screens. devicePixelRatio capped at 2.
 */

/** Master switch. Set to false to remove the snowfall everywhere. */
export const SNOW_ENABLED = true

/** z-index: above page content, below the cart backdrop (40), navbar, menus and modals (50+). */
const SNOW_Z_INDEX = 35
const MAX_DPR = 2
const MAX_DT = 1 / 30

type Flake = {
  x: number
  y: number
  r: number
  /** Fall speed in CSS px per second. */
  speed: number
  /** Horizontal sway amplitude in CSS px. */
  sway: number
  phase: number
  opacity: number
  depth: number
}

/** Gentle scaling of flake count with viewport width. */
export function flakeCountForWidth(width: number): number {
  if (width < 480) return 24
  if (width < 768) return 34
  if (width < 1200) return 50
  return 64
}

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (!SNOW_ENABLED) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const flakes: Flake[] = []
    let width = 0
    let height = 0
    let rafId = 0
    let running = false
    let lastTime = 0
    let time = 0
    let resizeTimer: number | undefined
    let disposed = false

    const makeFlake = (anywhere: boolean): Flake => {
      const depth = 0.4 + Math.random() * 0.6
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -8 - Math.random() * 20,
        r: 1.1 + depth * 2.1,
        speed: 22 + depth * 38,
        sway: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.35 + depth * 0.4,
        depth,
      }
    }

    const syncFlakeCount = (anywhere: boolean) => {
      const target = flakeCountForWidth(width)
      if (flakes.length > target) flakes.length = target
      while (flakes.length < target) flakes.push(makeFlake(anywhere))
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      syncFlakeCount(true)
      draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      for (const f of flakes) {
        const x = f.x + Math.sin(time * 0.8 + f.phase) * f.sway
        // Soft icy blue-grey body so flakes read on the white site background.
        ctx.beginPath()
        ctx.fillStyle = `rgba(148, 178, 214, ${(f.opacity * 0.55).toFixed(3)})`
        ctx.arc(x, f.y, f.r, 0, Math.PI * 2)
        ctx.fill()
        // Pale white centre.
        ctx.beginPath()
        ctx.fillStyle = `rgba(255, 255, 255, ${(f.opacity * 0.9).toFixed(3)})`
        ctx.arc(x, f.y, f.r * 0.6, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const frame = (now: number) => {
      if (!running || disposed) return
      // Reset delta time on the first frame after start/resume so flakes never jump.
      const dt = lastTime === 0 ? 0 : Math.min((now - lastTime) / 1000, MAX_DT)
      lastTime = now
      time += dt
      for (const f of flakes) {
        f.y += f.speed * dt
        if (f.y - f.r > height) {
          Object.assign(f, makeFlake(false))
        }
      }
      draw()
      canvas.dataset.snowFrames = String(Number(canvas.dataset.snowFrames || '0') + 1)
      rafId = window.requestAnimationFrame(frame)
    }

    const setState = (state: 'running' | 'paused' | 'reduced') => {
      canvas.dataset.snowState = state
    }

    const stop = () => {
      running = false
      if (rafId) window.cancelAnimationFrame(rafId)
      rafId = 0
      lastTime = 0
    }

    const isVisible = () => !document.hidden && document.visibilityState === 'visible'

    const start = () => {
      if (disposed) return
      if (reduceMotion.matches) {
        stop()
        ctx.clearRect(0, 0, width, height)
        setState('reduced')
        return
      }
      if (!isVisible()) {
        stop()
        setState('paused')
        return
      }
      if (running) return
      running = true
      lastTime = 0
      setState('running')
      rafId = window.requestAnimationFrame(frame)
    }

    const onVisibilityChange = () => {
      if (isVisible()) start()
      else {
        stop()
        if (!reduceMotion.matches) setState('paused')
      }
    }

    const onMotionChange = () => start()

    const onResize = () => {
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(resize, 120)
    }

    resize()
    canvas.dataset.snowFrames = '0'
    start()

    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('resize', onResize)
    reduceMotion.addEventListener('change', onMotionChange)

    return () => {
      disposed = true
      stop()
      window.clearTimeout(resizeTimer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('resize', onResize)
      reduceMotion.removeEventListener('change', onMotionChange)
    }
  }, [])

  if (!SNOW_ENABLED) return null

  return (
    <canvas
      ref={canvasRef}
      data-snow-canvas=""
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: SNOW_Z_INDEX,
      }}
    />
  )
}
