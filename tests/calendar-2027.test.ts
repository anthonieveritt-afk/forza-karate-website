import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, it, expect, vi, afterEach } from 'vitest'
import CalendarPage from '@/app/calendar/page'
import { EVENTS, groupByMonth } from '@/lib/events'

afterEach(() => vi.useRealTimers())

describe('public calendar from 2027', () => {
  it('contains the January and February 2027 events and no 2026 events', () => {
    expect(EVENTS.some((e) => e.date.startsWith('2026') || e.dateEnd?.startsWith('2026'))).toBe(false)
    expect(EVENTS.filter((e) => e.date.startsWith('2027-01'))).toHaveLength(3)
    expect(EVENTS.filter((e) => e.date.startsWith('2027-02'))).toHaveLength(3)
    expect(Object.keys(groupByMonth(EVENTS))).toEqual(['January 2027', 'February 2027'])
  })

  it('shows only populated months and filters, expanded even later in the year', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2027-01-01T16:30:00Z'))
    let html = renderToStaticMarkup(createElement(CalendarPage))
    expect(html).toContain('January 2027')
    expect(html).toContain('February 2027')
    expect(html).toContain('All events')
    expect(html).toContain('Coaching')
    const buttons = [...html.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1].replace(/<[^>]+>/g, ''))
    expect(buttons).toHaveLength(4)
    expect(buttons.some((b) => b.includes('Coaching'))).toBe(true)

    vi.setSystemTime(new Date('2027-01-09T18:00:00Z'))
    html = renderToStaticMarkup(createElement(CalendarPage))
    expect(html).not.toContain('opacity-50')
    expect(html.split('https://murgia.co.uk/f/preparation-training-2026-e7d7').length - 1).toBe(6)

    vi.setSystemTime(new Date('2027-01-10T12:00:00Z'))
    html = renderToStaticMarkup(createElement(CalendarPage))
    expect(html.split('opacity-50').length - 1).toBe(1)
  })
})
