import type { Metadata } from 'next'
import Link from 'next/link'
import { Calendar, ExternalLink } from 'lucide-react'
import { pageMeta } from '@/lib/seo'
import {
  TRAINING_13_PLUS_TITLE,
  TRAINING_13_PLUS_IDS,
  KATA_TRAINING_PREP_TITLE,
  KATA_TRAINING_PREP_IDS,
  TRAINING_REGISTER_HREF,
  getEventsByIds,
  formatSessionLine,
  type ClubEvent,
} from '@/lib/events'

export const metadata: Metadata = pageMeta({
  path: '/events',
  title: 'Events',
  description: 'Upcoming Forza Karate Club training sessions, including Kata Training Preparation 2026/27 and sessions for 13 years plus.',
})

type Series = {
  id: string
  title: string
  eligibility: string
  events: ClubEvent[]
}

const SERIES: Series[] = [
  {
    id: 'training-13-plus',
    title: TRAINING_13_PLUS_TITLE,
    eligibility: '13 years plus',
    events: getEventsByIds(TRAINING_13_PLUS_IDS),
  },
  {
    id: 'kata-training-preparation',
    title: KATA_TRAINING_PREP_TITLE,
    eligibility: 'All ages',
    events: getEventsByIds(KATA_TRAINING_PREP_IDS),
  },
]

function todayUk(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' })
}

function RegisterLink() {
  return (
    <a
      href={TRAINING_REGISTER_HREF}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 rounded-lg bg-[#dc2626] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b91c1c]"
    >
      Register here <ExternalLink className="h-4 w-4" aria-hidden />
    </a>
  )
}

export default function EventsPage() {
  const today = todayUk()

  return (
    <main className="bg-white">
      <section className="border-b border-black/5 px-4 pb-16 pt-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex items-center gap-2">
            <div className="h-0.5 w-8 bg-[#dc2626]" />
            <span className="text-sm font-medium uppercase tracking-wider text-[#dc2626]">Events</span>
          </div>
          <h1 className="mb-4 text-5xl font-bold text-[#111111]">Events</h1>
          <p className="max-w-2xl text-xl text-gray-500">
            Upcoming training sessions. Dates and start times are listed below — register with the link on each series.
          </p>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl space-y-8">
          {SERIES.map((series) => {
            const upcoming = series.events.filter((ev) => ev.date >= today)
            if (upcoming.length === 0) return null

            return (
              <article key={series.id} id={series.id} className="scroll-mt-24 rounded-2xl border border-black/8 bg-white p-6 sm:p-8">
                <h2 className="text-2xl font-bold text-[#111111]">{series.title}</h2>
                <p className="mt-1 text-sm text-gray-500">{series.eligibility}</p>
                <ul className="mt-6 space-y-3">
                  {upcoming.map((ev) => (
                    <li key={ev.id} className="flex gap-3 text-[#111111]">
                      <Calendar className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#dc2626]" aria-hidden />
                      <span>{formatSessionLine(ev)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-6"><RegisterLink /></div>
              </article>
            )
          })}

          <p className="text-sm text-gray-500">
            These dates also appear on the{' '}
            <Link href="/calendar" className="font-medium text-[#dc2626] hover:underline">
              events calendar
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  )
}
