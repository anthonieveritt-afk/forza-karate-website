import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { siteNavItems } from '@/lib/site-nav'

const navbar = readFileSync('components/layout/Navbar.tsx', 'utf8')

describe('Shorter grouped top navigation', () => {
  it('uses the shared siteNavItems list for both desktop and mobile menus', () => {
    expect(navbar).toContain("import { siteNavItems } from '@/lib/site-nav'")
    const navMaps = navbar.match(/siteNavItems\.map/g) ?? []
    expect(navMaps.length).toBe(2)
  })

  it('keeps the requested top-level order, with FAQ and Shop as plain links', () => {
    expect(siteNavItems.map((item) => item.label)).toEqual([
      'Dojo',
      "Who's who",
      'Gradings',
      'Shop',
      'Latest News',
      'FAQ',
      'Other',
    ])
    expect(siteNavItems.find((item) => item.label === 'Shop')?.href).toBe('/shop')
    expect(siteNavItems.find((item) => item.label === 'Shop')?.children).toBeUndefined()
    expect(siteNavItems.find((item) => item.label === 'FAQ')?.href).toBe('/faq')
    expect(siteNavItems.find((item) => item.label === 'FAQ')?.children).toBeUndefined()
  })

  it('places leftover links under the matching topic and points sub-links at existing pages', () => {
    const byLabel = Object.fromEntries(siteNavItems.map((item) => [item.label, item]))

    expect(byLabel['Dojo'].href).toBe('/dojos')
    expect(byLabel['Dojo'].children).toEqual([
      { href: '/classes', label: 'Classes' },
      { href: '/dojos', label: 'Dojos' },
    ])

    expect(byLabel["Who's who"].href).toBe('/instructors')
    expect(byLabel["Who's who"].children).toEqual([
      { href: '/instructors', label: 'Instructors' },
      { href: '/team', label: 'Team' },
    ])

    expect(byLabel['Gradings'].href).toBe('/gradings')
    expect(byLabel['Gradings'].children).toEqual([
      { href: '/news?category=grading&dojo=rayleigh', label: 'Rayleigh' },
      { href: '/news?category=grading&dojo=upminster', label: 'Upminster' },
    ])

    expect(byLabel['Latest News'].href).toBe('/news')
    expect(byLabel['Latest News'].children).toEqual([
      { href: '/news?category=club-news', label: 'Club news' },
      { href: '/news?category=competitions', label: 'Competition' },
      { href: '/gallery', label: 'Gallery' },
    ])

    expect(byLabel['Other'].href).toBe('/downloads')
    expect(byLabel['Other'].children).toEqual([
      { href: '/downloads', label: 'Downloads' },
      { href: '/dojo-dash', label: 'Games' },
    ])
  })

  it('keeps parents clickable on desktop and uses a mobile accordion for the same groups', () => {
    expect(navbar).toContain('item.children')
    expect(navbar).toContain('group-hover:opacity-100')
    expect(navbar).toContain('toggleSection')
    expect(navbar).toContain('openSection === item.label')
    expect(navbar).toContain('Book a Trial')
    expect(navbar).toContain('Members')
  })

  it('shows the desktop bar from xl (1280px) so the menu does not overflow on tablet widths', () => {
    expect(navbar).toContain('hidden xl:flex items-center gap-7 flex-nowrap')
    expect(navbar).toContain('hidden xl:block')
    expect(navbar).toContain('xl:hidden p-2')
    expect(navbar).toContain('xl:hidden border-t')
    expect(navbar).not.toMatch(/hidden md:flex/)
    expect(navbar).not.toMatch(/\bmd:hidden\b/)
  })
})
