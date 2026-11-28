import type { Metadata } from 'next'
import Link from 'next/link'
import { pageMeta } from '@/lib/seo'
import { TERM_DATES, TERM_DATES_UPDATED, formatMonday, formatRange, londonToday, upcomingClosed } from '@/lib/term-dates'

export const metadata: Metadata = pageMeta({
  path: '/term-dates',
  title: 'Term Dates and Closed Weeks',
  description: 'When Forza Karate Club classes are closed for half-term, Christmas, Easter and summer at the Rayleigh and Upminster dojos. The two dojos have different closed weeks.',
})

// Re-render at least hourly so finished breaks drop off the list.
export const revalidate = 3600

export default function TermDatesPage() {
  const today = londonToday()
  return (
    <div className="bg-white">
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-black/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-0.5 bg-[#dc2626]" />
            <span className="text-sm font-medium text-[#dc2626] uppercase tracking-wider">Term dates</span>
          </div>
          <h1 className="text-5xl font-bold text-[#111111] mb-4">Term dates and closed weeks</h1>
          <p className="text-xl text-gray-500 max-w-2xl">
            Our two dojos do not have the same holidays. Check the dojo you train at. Classes run in term time only and are closed on the weeks below.
          </p>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          {TERM_DATES.map((d) => {
            const closed = upcomingClosed(d, today)
            return (
              <div key={d.id} id={d.id} className="rounded-2xl border border-black/8 p-6 sm:p-8 scroll-mt-24">
                <h2 className="text-2xl font-bold text-[#111111] mb-1">{d.name} dojo</h2>
                <p className="text-sm text-gray-500 mb-1">{d.venue}</p>
                <p className="text-sm text-gray-500 mb-6">{d.follows}</p>

                <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400 mb-3">No classes</h3>
                <ul className="space-y-4">
                  {closed.map((r) => (
                    <li key={r.label} className="border-l-2 border-[#dc2626] pl-4">
                      <p className="font-semibold text-[#111111] text-sm">{r.label}</p>
                      <p className="text-sm text-gray-600">{formatRange(r.start, r.end)}</p>
                      <p className="text-sm text-gray-500">Classes restart the week beginning {formatMonday(r.next)}</p>
                      {r.note && <p className="text-xs text-gray-400 mt-0.5">{r.note}</p>}
                    </li>
                  ))}
                </ul>
                <p className="text-sm text-gray-500 mt-6">{d.summer}</p>
              </div>
            )
          })}
        </div>

        <div className="max-w-7xl mx-auto mt-10 text-sm text-gray-500 space-y-2">
          <p>
            <strong className="text-[#111111]">Whitsun 2027:</strong> Rayleigh is closed for two weeks (31 May to 11 June). Upminster is closed for one week (31 May to 4 June).
          </p>
          <p>
            Dates last checked {TERM_DATES_UPDATED}. If anything changes we will post it in our <Link href="/news" className="text-[#dc2626] hover:underline">latest news</Link>.
            Questions? See the <Link href="/faq" className="text-[#dc2626] hover:underline">FAQ</Link> or <Link href="/contact" className="text-[#dc2626] hover:underline">contact us</Link>.
          </p>
        </div>
      </section>
    </div>
  )
}
