import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { competitionLink } from '@/lib/members/competition-link'

describe('portal competition links', () => {
  it('links to the FIKC results page, and to deep links on fikc.co.uk', () => {
    expect(competitionLink('https://fikc.co.uk/results')).toBe('https://fikc.co.uk/results')
    expect(competitionLink('https://fikc.co.uk/results?division=2#event-14')).toBe('https://fikc.co.uk/results?division=2#event-14')
    expect(competitionLink('https://www.fikc.co.uk/results')).toBe('https://www.fikc.co.uk/results')
  })
  it('shows no link when there is no url (staff-entered rows, older Office)', () => {
    expect(competitionLink(undefined)).toBeNull()
    expect(competitionLink(null)).toBeNull()
    expect(competitionLink('')).toBeNull()
  })
  it('never links to other hosts, plain http, scripts or look-alike domains', () => {
    for (const bad of ['javascript:alert(1)', 'http://fikc.co.uk/results', 'https://evil.example/results', 'https://fikc.co.uk.evil.example/', 'https://notfikc.co.uk/', 'https://user:pw@fikc.co.uk/', 'data:text/html,x', '/results'])
      expect(competitionLink(bad), bad).toBeNull()
  })
  it('the portal page renders every competition row through competitionLink, opening in a new tab safely', () => {
    const page = readFileSync('app/members/portal/page.tsx', 'utf8')
    expect(page).toContain("competitionLink(c.sourceUrl)")
    expect(page).toContain('target="_blank" rel="noopener noreferrer"')
  })
})
