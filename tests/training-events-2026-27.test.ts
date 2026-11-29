import { describe, it, expect } from 'vitest'
import {
  EVENTS,
  TRAINING_13_PLUS_TITLE,
  TRAINING_13_PLUS_IDS,
  TRAINING_13_PLUS_HREF,
  KATA_TRAINING_PREP_TITLE,
  KATA_TRAINING_PREP_IDS,
  KATA_TRAINING_PREP_HREF,
  KUMITE_U13_TITLE,
  KUMITE_U13_IDS,
  KUMITE_U13_HREF,
  TRAINING_REGISTER_HREF,
  TRAINING_VENUE_ADDRESSES,
  getEventsByIds,
  formatSessionLine,
  formatVenueLine,
} from '../lib/events'
import { membersEventLinks } from '../lib/members/links'

function weekday(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long' })
}

const CHINGFORD = TRAINING_VENUE_ADDRESSES.Chingford
const RAYLEIGH = TRAINING_VENUE_ADDRESSES.Rayleigh
const CHIGWELL = TRAINING_VENUE_ADDRESSES.Chigwell

function expectTrainingSession(ev: (typeof EVENTS)[number], title: string, eligibility: string) {
  expect(ev.title).toBe(title)
  expect(ev.eligibility).toBe(eligibility)
  expect(ev.category).toBe('Coaching')
  expect(ev.registrationHref).toBe(TRAINING_REGISTER_HREF)
  expect(ev.time).toBeTruthy()
  expect(ev).not.toHaveProperty('dateEnd')
  expect(ev).not.toHaveProperty('notes')
  expect(JSON.stringify(ev).toLowerCase()).not.toMatch(/\bfree\b/)
  expect(JSON.stringify(ev)).not.toMatch(/£/)
}

describe('Kata Training Preparation 2026/27', () => {
  const sessions = getEventsByIds(KATA_TRAINING_PREP_IDS)

  it('uses the official title and shared register link on every kata session', () => {
    expect(KATA_TRAINING_PREP_TITLE).toBe('Kata Training Preparation 2026/27')
    expect(TRAINING_REGISTER_HREF).toBe('https://f8s.co/21zc')
    expect(sessions).toHaveLength(3)
    for (const ev of sessions) {
      expectTrainingSession(ev, KATA_TRAINING_PREP_TITLE, 'All ages')
    }
  })

  it('updates the existing 5 December 2026 Chingford 3:00pm session rather than duplicating it', () => {
    const dec = EVENTS.filter((e) => e.date === '2026-12-05' && e.time === '3:00pm' && e.venue === 'Chingford' && e.category === 'Coaching')
    expect(dec).toHaveLength(1)
    expect(dec[0].id).toBe('kata-dec')
    expect(sessions[0]).toMatchObject({
      id: 'kata-dec',
      date: '2026-12-05',
      time: '3:00pm',
      venue: 'Chingford',
      venueAddress: CHINGFORD,
    })
    expect(weekday('2026-12-05')).toBe('Saturday')
    expect(formatSessionLine(sessions[0])).toBe('Saturday 5th December 2026 (Chingford) 3:00pm start')
    expect(formatVenueLine(sessions[0])).toBe(`Chingford — ${CHINGFORD}`)
  })

  it('lists Saturday 9 January 2027 in Rayleigh at 3:00pm start', () => {
    expect(sessions[1]).toMatchObject({
      id: 'kata-jan-2027',
      date: '2027-01-09',
      time: '3:00pm',
      venue: 'Rayleigh',
      venueAddress: RAYLEIGH,
    })
    expect(weekday('2027-01-09')).toBe('Saturday')
    expect(formatSessionLine(sessions[1])).toBe('Saturday 9th January 2027 (Rayleigh) 3:00pm start')
    expect(formatVenueLine(sessions[1])).toBe(`Rayleigh — ${RAYLEIGH}`)
  })

  it('lists Saturday 6 February 2027 in Chigwell at 3:00pm start', () => {
    expect(sessions[2]).toMatchObject({
      id: 'kata-feb-2027',
      date: '2027-02-06',
      time: '3:00pm',
      venue: 'Chigwell',
      venueAddress: CHIGWELL,
    })
    expect(weekday('2027-02-06')).toBe('Saturday')
    expect(formatSessionLine(sessions[2])).toBe('Saturday 6th February 2027 (Chigwell) 3:00pm start')
    expect(formatVenueLine(sessions[2])).toBe(`Chigwell — ${CHIGWELL}`)
  })
})

describe('Kumite Training Preparation (Under 13, 12 years and below)', () => {
  const sessions = getEventsByIds(KUMITE_U13_IDS)

  it('uses KUMITE_U13_TITLE and the shared register link on every under-13 session', () => {
    expect(KUMITE_U13_TITLE).toBe('Kumite Training Preparation (Under 13, 12 years and below)')
    expect(sessions).toHaveLength(3)
    for (const ev of sessions) {
      expectTrainingSession(ev, KUMITE_U13_TITLE, 'Under 13, 12 years and below')
    }
  })

  it('updates the existing 20 December 2026 Chingford 2:00pm session rather than duplicating it', () => {
    const dec = EVENTS.filter((e) => e.date === '2026-12-20' && e.time === '2:00pm' && e.venue === 'Chingford' && e.eligibility === 'Under 13, 12 years and below')
    expect(dec).toHaveLength(1)
    expect(dec[0].id).toBe('kum-dec')
    expect(sessions[0]).toMatchObject({
      id: 'kum-dec',
      date: '2026-12-20',
      time: '2:00pm',
      venue: 'Chingford',
      venueAddress: CHINGFORD,
    })
    expect(weekday('2026-12-20')).toBe('Sunday')
    expect(formatSessionLine(sessions[0])).toBe('Sunday 20th December 2026 (Chingford) 2:00pm start')
  })

  it('lists Sunday 10 January 2027 in Rayleigh at 11:00am start', () => {
    expect(sessions[1]).toMatchObject({
      id: 'kum-u12-jan-2027',
      date: '2027-01-10',
      time: '11:00am',
      venue: 'Rayleigh',
      venueAddress: RAYLEIGH,
    })
    expect(weekday('2027-01-10')).toBe('Sunday')
    expect(formatSessionLine(sessions[1])).toBe('Sunday 10th January 2027 (Rayleigh) 11:00am start')
  })

  it('lists Sunday 14 February 2027 in Chigwell at 11:00am start', () => {
    expect(sessions[2]).toMatchObject({
      id: 'kum-u12-feb-2027',
      date: '2027-02-14',
      time: '11:00am',
      venue: 'Chigwell',
      venueAddress: CHIGWELL,
    })
    expect(weekday('2027-02-14')).toBe('Sunday')
    expect(formatSessionLine(sessions[2])).toBe('Sunday 14th February 2027 (Chigwell) 11:00am start')
    expect(formatVenueLine(sessions[2])).toBe(`Chigwell — ${CHIGWELL}`)
  })
})

describe('Kumite Training Preparation (13 years plus)', () => {
  const sessions = getEventsByIds(TRAINING_13_PLUS_IDS)

  it('uses TRAINING_13_PLUS_TITLE on every 13+ session so the name is easy to change', () => {
    expect(TRAINING_13_PLUS_TITLE).toBe('Kumite Training Preparation (13 years plus)')
    expect(sessions).toHaveLength(3)
    for (const ev of sessions) {
      expectTrainingSession(ev, TRAINING_13_PLUS_TITLE, '13 years plus')
    }
  })

  it('lists Sunday 20 December 2026 in Chingford at 2:00pm start, sharing the slot with the under-13 group', () => {
    expect(sessions[0]).toMatchObject({
      id: 't13-dec-2026',
      date: '2026-12-20',
      time: '2:00pm',
      venue: 'Chingford',
      venueAddress: CHINGFORD,
    })
    expect(weekday('2026-12-20')).toBe('Sunday')
    expect(formatSessionLine(sessions[0])).toBe('Sunday 20th December 2026 (Chingford) 2:00pm start')

    const shared = EVENTS.filter((e) => e.date === '2026-12-20' && e.time === '2:00pm' && e.venue === 'Chingford' && e.category === 'Coaching')
    expect(shared.map((e) => e.id).sort()).toEqual(['kum-dec', 't13-dec-2026'])
  })

  it('lists Sunday 10 January 2027 in Rayleigh at 1:00pm start', () => {
    expect(sessions[1]).toMatchObject({
      id: 't13-jan-2027',
      date: '2027-01-10',
      time: '1:00pm',
      venue: 'Rayleigh',
      venueAddress: RAYLEIGH,
    })
    expect(weekday('2027-01-10')).toBe('Sunday')
    expect(formatSessionLine(sessions[1])).toBe('Sunday 10th January 2027 (Rayleigh) 1:00pm start')
  })

  it('lists Sunday 14 February 2027 in Chigwell at 1:00pm start', () => {
    expect(sessions[2]).toMatchObject({
      id: 't13-feb-2027',
      date: '2027-02-14',
      time: '1:00pm',
      venue: 'Chigwell',
      venueAddress: CHIGWELL,
    })
    expect(weekday('2027-02-14')).toBe('Sunday')
    expect(formatSessionLine(sessions[2])).toBe('Sunday 14th February 2027 (Chigwell) 1:00pm start')
    expect(formatVenueLine(sessions[2])).toBe(`Chigwell — ${CHIGWELL}`)
  })
})

describe('Members Events menu', () => {
  it('links all three series to the public Events page', () => {
    expect(membersEventLinks).toEqual(
      expect.arrayContaining([
        { href: KATA_TRAINING_PREP_HREF, label: KATA_TRAINING_PREP_TITLE },
        { href: KUMITE_U13_HREF, label: KUMITE_U13_TITLE },
        { href: TRAINING_13_PLUS_HREF, label: TRAINING_13_PLUS_TITLE },
      ]),
    )
  })
})

describe('calendar ids stay unique', () => {
  it('does not add a second event with a reused id', () => {
    const ids = EVENTS.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})
