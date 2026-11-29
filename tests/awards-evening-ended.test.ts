import { readFileSync, existsSync } from 'fs'
import { describe, it, expect } from 'vitest'
import { EVENTS } from '../lib/events'
import { HIDDEN_SLUGS, getPost } from '@/lib/news'
import { membersEventLinks } from '@/lib/members/links'

describe('Awards Evening & Christmas Party 2026 is off the public site', () => {
  it('keeps the calendar entry but hides it', () => {
    const ev = EVENTS.find((e) => e.id === 'awards-xmas-2026')
    expect(ev).toBeTruthy()
    expect(ev!.hidden).toBe(true)
  })

  it('does not list the event in the members menu', () => {
    expect(membersEventLinks.some((l) => l.href === '/events/awards-christmas-2026')).toBe(false)
  })

  it('unpublishes the ticket-sales news post', () => {
    expect(HIDDEN_SLUGS.has('awards-evening-christmas-party-2026')).toBe(true)
    expect(getPost('awards-evening-christmas-party-2026')).toBeUndefined()
  })

  it('removes the event page and redirects the old URL to the calendar', () => {
    expect(existsSync('app/events/awards-christmas-2026/page.tsx')).toBe(false)
    const config = readFileSync('next.config.ts', 'utf8')
    expect(config).toMatch(/source: '\/events\/awards-christmas-2026',\s*destination: '\/calendar'/)
    expect(config).not.toMatch(/source: '\/events\/awards-christmas-2026'[\s\S]{0,80}headers/)
  })
})
