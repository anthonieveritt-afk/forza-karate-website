'use client'

import { useEffect, useState, type ComponentType } from 'react'
import { usePathname } from 'next/navigation'

/**
 * Mounts the snowfall only in the browser, after hydration and once the browser
 * is idle, so it is not part of the initial page load. Hidden on the projector
 * vote poster page, which hides the rest of the site chrome too.
 */
export default function SnowfallMount() {
  const pathname = usePathname()
  const [Snow, setSnow] = useState<ComponentType | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = () => {
      import('./Snowfall').then((mod) => {
        if (!cancelled) setSnow(() => mod.default)
      })
    }
    let idleId: number | undefined
    let timerId: number | undefined
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(load, { timeout: 2000 })
    } else {
      timerId = window.setTimeout(load, 400)
    }
    return () => {
      cancelled = true
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      }
      if (timerId !== undefined) window.clearTimeout(timerId)
    }
  }, [])

  const path = (pathname || '').replace(/\/+$/, '') || '/'
  if (!Snow || path === '/vote-poster') return null
  return <Snow />
}
