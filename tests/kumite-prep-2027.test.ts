import { readFileSync } from 'fs'
import { describe, it, expect } from 'vitest'
import { EVENTS } from '../lib/events'

function weekday(iso: string) {
  return new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long' })
}

const BOOKING = 'https://murgia.co.uk/f/preparation-training-2026-e7d7'

describe('Preparation Training 2027', () => {
  const sessions = [
    ['kata-jan-2027', 'Kata', '2027-01-09', 'Saturday', '3:00pm', 'Rayleigh Primary School, Love Lane, Rayleigh, SS6 7DD', 'All ages'],
    ['kum-u12-jan-2027', 'Kumite', '2027-01-10', 'Sunday', '11:00am', 'Rayleigh Primary School, Love Lane, Rayleigh, SS6 7DD', '12 years & below'],
    ['kum-s-jan-2027', 'Kumite', '2027-01-10', 'Sunday', '1:00pm', 'Rayleigh Primary School, Love Lane, Rayleigh, SS6 7DD', '13 years+'],
    ['kata-feb-2027', 'Kata', '2027-02-06', 'Saturday', '3:00pm', 'Chigwell', 'All ages'],
    ['kum-u12-feb-2027', 'Kumite', '2027-02-14', 'Sunday', '11:00am', 'Chigwell', '12 years & below'],
    ['kum-s-feb-2027', 'Kumite', '2027-02-14', 'Sunday', '1:00pm', 'Chigwell', '13 years+'],
  ] as const

  it.each(sessions)('lists confirmed %s session with the MurgiaForms booking link', (id, kind, date, day, time, venue, eligibility) => {
    const event = EVENTS.find((e) => e.id === id)
    expect(event).toMatchObject({ title: kind + ' Training Preparation', date, time, venue, eligibility, registrationHref: BOOKING })
    expect(event?.hidden).not.toBe(true)
    expect(event?.notes ?? '').not.toMatch(/provisional/i)
    expect(weekday(date)).toBe(day)
  })

  it('uses the new booking link for all six 2027 preparation training events', () => {
    const source = readFileSync('lib/events.ts', 'utf8')
    expect(source).not.toContain('21zc')
    expect(EVENTS.filter((e) => e.date.startsWith('2027-01') || e.date.startsWith('2027-02')).filter((e) => e.registrationHref === BOOKING)).toHaveLength(6)
  })
})
