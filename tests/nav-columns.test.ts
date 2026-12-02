import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { siteNavColumns, siteNavLinks } from '@/lib/site-nav'

const navbar = readFileSync('components/layout/Navbar.tsx', 'utf8')
const footer = readFileSync('components/layout/Footer.tsx', 'utf8')

describe('Main menu uses the footer columns', () => {
  it('shares one column list between the header and the footer', () => {
    expect(navbar).toContain("import { siteNavColumns } from '@/lib/site-nav'")
    expect(footer).toContain("import { siteNavColumns } from '@/lib/site-nav'")
    expect(navbar).toMatch(/siteNavColumns\.map/)
    expect(footer).toMatch(/siteNavColumns\.map/)
  })

  it('keeps the three requested columns and labels, with relative links only', () => {
    expect(siteNavColumns.map((column) => column.heading)).toEqual(['Training', 'Club', 'Info'])

    expect(siteNavColumns[0].links).toEqual([
      { href: '/classes', label: 'Classes' },
      { href: '/classes/ninjas', label: 'Forza Ninjas' },
      { href: '/classes/juniors', label: 'Forza Juniors' },
      { href: '/classes/seniors', label: 'Forza Club' },
      { href: '/gradings', label: 'Gradings' },
      { href: '/calendar', label: 'Calendar' },
    ])

    expect(siteNavColumns[1].links).toEqual([
      { href: '/team', label: 'Team Forza' },
      { href: '/instructors', label: 'Instructors' },
      { href: '/hall-of-fame', label: 'Hall of Fame' },
      { href: '/gallery', label: 'Gallery' },
      { href: '/shop', label: 'Shop' },
      { href: '/join', label: 'Join Today' },
    ])

    expect(siteNavColumns[2].links).toEqual([
      { href: '/dojos/rayleigh', label: 'Rayleigh Dojo' },
      { href: '/dojos/upminster', label: 'Upminster Dojo' },
      { href: '/safeguarding', label: 'Safeguarding' },
      { href: '/privacy-policy', label: 'Privacy Policy' },
      { href: '/downloads', label: 'Downloads' },
      { href: '/faq', label: 'FAQ' },
      { href: '/dojo-dash', label: 'Forza Game (learning game)' },
      { href: '/contact', label: 'Contact' },
    ])

    expect(siteNavLinks).toHaveLength(20)
    for (const link of siteNavLinks) {
      expect(link.href.startsWith('/')).toBe(true)
      expect(link.href).not.toMatch(/vercel\.app/i)
      expect(link.href).not.toMatch(/^https?:/)
    }
  })

  it('opens a three-column mega menu on desktop and grouped sections in the mobile drawer', () => {
    expect(navbar).toContain('id="site-mega-menu"')
    expect(navbar).toContain('grid grid-cols-3')
    expect(navbar).toContain('aria-expanded={megaOpen}')
    expect(navbar).toContain('aria-haspopup="true"')
    expect(navbar).toContain('aria-controls="site-mega-menu"')
    expect(navbar).toContain("event.key === 'Escape'")
    expect(navbar).toContain('id="mobile-menu"')
    expect(navbar).toContain('uppercase tracking-wider py-2">{column.heading}')
  })

  it('keeps the Book a Trial CTA, Members menu, and the xl desktop breakpoint', () => {
    expect(navbar).toContain('Book a Trial')
    expect(navbar).toContain('Members')
    expect(navbar).toContain('hidden xl:flex items-center gap-7 flex-nowrap')
    expect(navbar).toContain('hidden xl:block')
    expect(navbar).toContain('xl:hidden p-2')
    expect(navbar).toContain('xl:hidden border-t')
    expect(navbar).not.toMatch(/hidden md:flex/)
    expect(navbar).not.toMatch(/\bmd:hidden\b/)
  })
})
