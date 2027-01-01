export type EventCategory = 'Competition' | 'Coaching' | 'Super Champs' | 'Grading' | 'Para Karate' | 'Club Social'

export interface ClubEvent {
  id: string
  title: string
  date: string        // ISO YYYY-MM-DD (start)
  dateEnd?: string    // ISO YYYY-MM-DD (end, multi-day)
  time?: string
  venue: string
  category: EventCategory
  eligibility?: string
  notes?: string
  registrationHref?: string
  cancelled?: boolean
  hidden?: boolean   // unpublished: kept in data, not shown anywhere
}

export const EVENTS: ClubEvent[] = [
  // ── JANUARY 2027 ──
  { id: 'kata-jan-2027', title: 'Kata Training Preparation', date: '2027-01-09', time: '3:00pm', venue: 'Rayleigh Primary School, Love Lane, Rayleigh, SS6 7DD', category: 'Coaching', eligibility: 'All ages', notes: 'Two-hour session.', registrationHref: 'https://murgia.co.uk/f/preparation-training-2026-e7d7' },
  { id: 'kum-u12-jan-2027', title: 'Kumite Training Preparation', date: '2027-01-10', time: '11:00am', venue: 'Rayleigh Primary School, Love Lane, Rayleigh, SS6 7DD', category: 'Coaching', eligibility: '12 years & below', notes: 'Two-hour session.', registrationHref: 'https://murgia.co.uk/f/preparation-training-2026-e7d7' },
  { id: 'kum-s-jan-2027', title: 'Kumite Training Preparation', date: '2027-01-10', time: '1:00pm', venue: 'Rayleigh Primary School, Love Lane, Rayleigh, SS6 7DD', category: 'Coaching', eligibility: '13 years+', notes: 'Two-hour session.', registrationHref: 'https://murgia.co.uk/f/preparation-training-2026-e7d7' },

  // ── FEBRUARY 2027 ──
  { id: 'kata-feb-2027', title: 'Kata Training Preparation', date: '2027-02-06', time: '3:00pm', venue: 'Chigwell', category: 'Coaching', eligibility: 'All ages', notes: 'Two-hour session.', registrationHref: 'https://murgia.co.uk/f/preparation-training-2026-e7d7' },
  { id: 'kum-u12-feb-2027', title: 'Kumite Training Preparation', date: '2027-02-14', time: '11:00am', venue: 'Chigwell', category: 'Coaching', eligibility: '12 years & below', notes: 'Two-hour session.', registrationHref: 'https://murgia.co.uk/f/preparation-training-2026-e7d7' },
  { id: 'kum-s-feb-2027', title: 'Kumite Training Preparation', date: '2027-02-14', time: '1:00pm', venue: 'Chigwell', category: 'Coaching', eligibility: '13 years+', notes: 'Two-hour session.', registrationHref: 'https://murgia.co.uk/f/preparation-training-2026-e7d7' },
]


export const CATEGORY_COLOURS: Record<EventCategory, { bg: string; text: string; border: string }> = {
  Competition:   { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200' },
  Coaching:      { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' },
  'Super Champs':{ bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200' },
  Grading:       { bg: 'bg-red-50',    text: 'text-[#dc2626]',  border: 'border-red-200' },
  'Para Karate': { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200' },
  'Club Social': { bg: 'bg-yellow-50', text: 'text-yellow-800', border: 'border-yellow-200' },
}

export function formatEventDate(date: string, dateEnd?: string): string {
  const d = new Date(date + 'T12:00:00')
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }
  if (!dateEnd) return d.toLocaleDateString('en-GB', opts)
  const e = new Date(dateEnd + 'T12:00:00')
  if (d.getMonth() === e.getMonth()) {
    return `${d.getDate()}–${e.toLocaleDateString('en-GB', opts)}`
  }
  return `${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${e.toLocaleDateString('en-GB', opts)}`
}

export function groupByMonth(events: ClubEvent[]): Record<string, ClubEvent[]> {
  return events.reduce((acc, ev) => {
    const d = new Date(ev.date + 'T12:00:00')
    const key = d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
    if (!acc[key]) acc[key] = []
    acc[key].push(ev)
    return acc
  }, {} as Record<string, ClubEvent[]>)
}
