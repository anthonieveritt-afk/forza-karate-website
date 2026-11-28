'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useConsent } from '@/lib/use-consent'
import { setConsent } from '@/lib/consent'

export default function CookieBanner() {
  const consent = useConsent()
  const pathname = usePathname()
  if (consent !== 'unset' || pathname === '/vote-poster') return null
  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed inset-x-0 bottom-0 z-[60] border-t border-black/10 bg-white p-4 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] sm:p-5"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-relaxed text-gray-600">
          <strong className="text-[#111111]">Cookies on forzakarate.co.uk.</strong>{' '}
          We use essential storage to run the site. With your OK we also use Vercel Analytics and the Meta (Facebook) Pixel to see how the site is used and how our adverts perform. Nothing optional loads until you accept.{' '}
          <Link href="/cookie-policy" className="font-medium text-[#dc2626] underline underline-offset-2">Cookie policy</Link>
          {' · '}
          <Link href="/privacy-policy" className="font-medium text-[#dc2626] underline underline-offset-2">Privacy policy</Link>
        </p>
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => setConsent('rejected')}
            className="h-11 rounded-xl border border-black/20 bg-white px-5 text-sm font-semibold text-[#111111] hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#dc2626]"
          >
            Reject non-essential
          </button>
          <button
            type="button"
            onClick={() => setConsent('accepted')}
            className="h-11 rounded-xl bg-[#dc2626] px-5 text-sm font-semibold text-white hover:bg-[#b91c1c] focus:outline-none focus:ring-2 focus:ring-[#111111] focus:ring-offset-2"
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  )
}
