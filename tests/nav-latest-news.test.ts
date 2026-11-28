import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'

const navbar = readFileSync('components/layout/Navbar.tsx', 'utf8')

describe('Top nav Latest news link', () => {
  it('includes a Latest news item pointing at /news in navLinks, used by desktop and mobile menus', () => {
    expect(navbar).toMatch(/\{\s*href:\s*'\/news',\s*label:\s*'Latest news'\s*\}/)
    expect(navbar).toMatch(/href: '\/gallery'[\s\S]*href: '\/news'[\s\S]*href: '\/shop'/)
    const navLinksMaps = navbar.match(/navLinks\.map/g) ?? []
    expect(navLinksMaps.length).toBe(2)
  })

  it('shows the desktop bar from xl (1280px) so the extra item does not overflow on tablet widths', () => {
    expect(navbar).toContain('hidden xl:flex items-center gap-7 flex-nowrap')
    expect(navbar).toContain('hidden xl:block')
    expect(navbar).toContain('xl:hidden p-2')
    expect(navbar).toContain('xl:hidden border-t')
    expect(navbar).not.toMatch(/hidden md:flex/)
    expect(navbar).not.toMatch(/\bmd:hidden\b/)
  })
})
