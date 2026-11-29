import { describe, it, expect } from 'vitest'
import {
  EVENTS,
  KUMITE_U13_TITLE,
  KUMITE_U13_IDS,
  TRAINING_REGISTER_HREF,
  getEventsByIds,
} from '../lib/events'

describe('Kumite Training Preparation 2026/27 (under 13) — no leftover provisional entries', () => {
  const sessions = getEventsByIds(KUMITE_U13_IDS)

  it('keeps the existing kum-dec, January and February ids and points them at the shared register form', () => {
    expect(sessions.map((e) => e.id)).toEqual(['kum-dec', 'kum-u12-jan-2027', 'kum-u12-feb-2027'])
    for (const ev of sessions) {
      expect(ev.title).toBe(KUMITE_U13_TITLE)
      expect(ev.registrationHref).toBe(TRAINING_REGISTER_HREF)
      expect(ev.notes).toBeUndefined()
    }
  })

  it('moves the 14 February 2027 under-13 session from Chingford to Chigwell', () => {
    const feb = EVENTS.find((e) => e.id === 'kum-u12-feb-2027')
    expect(feb).toMatchObject({
      date: '2027-02-14',
      time: '11:00am',
      venue: 'Chigwell',
    })
    expect(EVENTS.filter((e) => e.id === 'kum-u12-feb-2027' && e.venue === 'Chingford')).toHaveLength(0)
  })
})
