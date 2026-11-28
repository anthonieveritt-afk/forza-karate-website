'use client'
import { Analytics } from '@vercel/analytics/next'
import MetaPixel from '@/components/tracking/MetaPixel'
import { useConsent } from '@/lib/use-consent'

/** Vercel Analytics and the Meta Pixel load only after the visitor has clicked Accept on the cookie banner. */
export default function ConsentGatedTracking() {
  const consent = useConsent()
  if (consent !== 'accepted') return null
  return (
    <>
      <Analytics />
      <MetaPixel />
    </>
  )
}
