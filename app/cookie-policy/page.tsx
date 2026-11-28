import type { Metadata } from 'next'
import Link from 'next/link'
import { pageMeta } from '@/lib/seo'
import CookieSettingsLink from '@/components/tracking/CookieSettingsLink'

export const metadata: Metadata = pageMeta({
  path: '/cookie-policy',
  title: 'Cookie Policy',
  description: 'Which cookies and similar technologies forzakarate.co.uk uses, what each one does, and how to accept, reject or change your choice.',
})

const h2 = 'text-xl font-bold text-[#111111] mb-3'
const th = 'text-left font-semibold text-[#111111] py-2 pr-4 align-top'
const td = 'py-2 pr-4 align-top border-t border-black/5'

export default function CookiePolicyPage() {
  return (
    <div className="bg-white">
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-black/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-0.5 bg-[#dc2626]" />
            <span className="text-sm font-medium text-[#dc2626] uppercase tracking-wider">Legal</span>
          </div>
          <h1 className="text-5xl font-bold text-[#111111] mb-4">Cookie Policy</h1>
          <p className="text-gray-500">Last updated: November 2026</p>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-10 text-gray-600 text-sm leading-relaxed">

          <div>
            <h2 className={h2}>What this page covers</h2>
            <p>
              Cookies are small files a website saves on your device. We also use similar browser storage (called localStorage and
              sessionStorage). This page lists what forzakarate.co.uk uses, and why. For how we handle personal data more
              generally, see our <Link href="/privacy-policy" className="text-[#dc2626] hover:underline">privacy policy</Link>.
            </p>
          </div>

          <div>
            <h2 className={h2}>Your choice</h2>
            <p className="mb-3">
              The first time you visit, a banner asks you to <strong>Accept all</strong> or <strong>Reject non-essential</strong>.
              Until you accept, we do not load Vercel Analytics or the Meta Pixel. Your choice is remembered in this browser.
              You can change it at any time:
            </p>
            <p>
              <CookieSettingsLink className="font-semibold text-[#dc2626] underline underline-offset-2 hover:no-underline">Change my cookie choice</CookieSettingsLink>
            </p>
          </div>

          <div>
            <h2 className={h2}>1. Essential (always on)</h2>
            <p className="mb-3">These make the site work. They do not track you across other sites, and they do not need your consent.</p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr><th className={th}>Name</th><th className={th}>What it does</th><th className={th}>How long</th></tr></thead>
                <tbody>
                  <tr><td className={td}>forza-members-auth (cookie)</td><td className={td}>Keeps you logged in to Forza Club Honbu, our members portal.</td><td className={td}>While you are logged in</td></tr>
                  <tr><td className={td}>forza-video-access (cookie)</td><td className={td}>Remembers that you have access to members&apos; videos.</td><td className={td}>Until it expires or you log out</td></tr>
                  <tr><td className={td}>fk_cookie_consent (browser storage)</td><td className={td}>Remembers your cookie choice.</td><td className={td}>Until you change it or clear your browser</td></tr>
                  <tr><td className={td}>forza_cart (browser storage)</td><td className={td}>Remembers what is in your shop basket.</td><td className={td}>Until you check out or clear your browser</td></tr>
                  <tr><td className={td}>forzaJoinPrefill, pendingEnrolMemberId, forzaTrialToken (browser storage)</td><td className={td}>Carries your answers from one step of joining or booking to the next, so you do not type them twice.</td><td className={td}>This visit, or until you clear your browser</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h2 className={h2}>2. Analytics and advertising (only if you accept)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr><th className={th}>Service</th><th className={th}>What it does</th><th className={th}>Who</th></tr></thead>
                <tbody>
                  <tr><td className={td}>Vercel Analytics</td><td className={td}>Counts page views and which pages are popular, so we can improve the site.</td><td className={td}>Vercel Inc.</td></tr>
                  <tr><td className={td}>Meta Pixel (_fbp, _fbc cookies)</td><td className={td}>Tells Meta (Facebook and Instagram) when someone visits, views the trial page or starts booking a trial, so we can measure how well our adverts work. We do not send names or contact details to Meta.</td><td className={td}>Meta Platforms Ireland Ltd. _fbp lasts up to 90 days; _fbc up to 90 days.</td></tr>
                  <tr><td className={td}>fk_utm (browser storage)</td><td className={td}>Remembers which advert or link brought you here, so we know which ones work. Kept for this visit only.</td><td className={td}>Forza Karate Club</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">If you reject, none of these load and nothing is lost: you can still use the whole site.</p>
          </div>

          <div>
            <h2 className={h2}>3. Content from other sites</h2>
            <ul className="list-disc pl-5 space-y-1">
              <li>Some pages show a <strong>Google map</strong> or a <strong>YouTube</strong> video. Those providers may set their own cookies when that content loads.</li>
              <li>The site&apos;s text font is stored on this website, so your browser does not contact Google to load it.</li>
              <li>Payments are taken on <strong>Stripe</strong> and <strong>GoCardless</strong> pages, which have their own cookie and privacy policies.</li>
            </ul>
          </div>

          <div>
            <h2 className={h2}>Managing cookies in your browser</h2>
            <p>
              You can also block or delete cookies in your browser settings. If you block essential cookies, parts of the site (such as logging in
              to Forza Club Honbu) will not work.
            </p>
          </div>

          <div>
            <h2 className={h2}>Questions</h2>
            <p>
              Email <a href="mailto:hello@forzakarate.co.uk" className="text-[#dc2626] hover:underline">hello@forzakarate.co.uk</a> or use
              the <Link href="/contact" className="text-[#dc2626] hover:underline">contact page</Link>.
            </p>
          </div>

        </div>
      </section>
    </div>
  )
}
