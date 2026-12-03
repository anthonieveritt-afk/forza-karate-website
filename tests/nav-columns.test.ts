import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import {
  siteNavColumns,
  siteNavLinks,
  headerVenues,
  headerClassProgrammes,
  headerAboutLinks,
  headerEventsLinks,
  headerMembersLinks,
  headerContactLinks,
  headerNavGroups,
  headerNavHrefs,
  TRIAL_BOOKING_HREF,
  TRIAL_BOOKING_LABEL,
} from '@/lib/site-nav'
import { RAYLEIGH_TIMETABLE, UPMINSTER_TIMETABLE } from '@/lib/seo'

const navbar = readFileSync('components/layout/Navbar.tsx', 'utf8')
const footer = readFileSync('components/layout/Footer.tsx', 'utf8')
const trialPage = readFileSync('app/trial-class/page.tsx', 'utf8')

describe('Footer keeps the existing three columns', () => {
  it('still renders siteNavColumns and does not switch to the header list', () => {
    expect(footer).toContain("import { siteNavColumns } from '@/lib/site-nav'")
    expect(footer).toMatch(/siteNavColumns\.map/)
    expect(footer).not.toContain('headerNavGroups')
    expect(footer).not.toContain('headerAboutLinks')
    expect(footer).not.toContain('Find a Class')
    expect(footer).not.toContain('Book a £10 Trial')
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
})

describe('Header uses the five-item menu plus a trial button', () => {
  it('does not reuse the footer column list in the header', () => {
    expect(navbar).not.toContain('siteNavColumns')
    expect(navbar).not.toContain('id="site-mega-menu"')
    expect(navbar).not.toContain('grid grid-cols-3')
  })

  it('lists the five main items in order, with the logo as Home', () => {
    expect(headerNavGroups.map((group) => group.label)).toEqual([
      'Find a Class',
      'About Forza',
      'Events',
      'Members',
      'Contact',
    ])
    expect(navbar).toContain('href="/"')
    expect(navbar).toContain('alt="Forza Karate Club"')
    expect(navbar).toContain('label="Find a Class"')
    expect(navbar).toContain('label="About Forza"')
    expect(navbar).toContain('label="Events"')
    expect(navbar).toContain('label="Members"')
    expect(navbar).toContain('label="Contact"')
  })

  it('puts Rayleigh then Upminster first in Find a Class, with timetable days, times and ages', () => {
    expect(headerVenues.map((venue) => venue.label)).toEqual(['Rayleigh', 'Upminster'])
    expect(headerVenues[0].href).toBe('/dojos/rayleigh')
    expect(headerVenues[1].href).toBe('/dojos/upminster')
    expect(headerVenues[0].timetable).toEqual(RAYLEIGH_TIMETABLE)
    expect(headerVenues[1].timetable).toEqual(UPMINSTER_TIMETABLE)
    expect(navbar).toContain('headerVenues')
    expect(navbar).toContain('slot.day')
    expect(navbar).toContain('slot.time')
    expect(navbar).toContain('slot.desc')
  })

  it('uses the site age ranges for class programmes', () => {
    expect(headerClassProgrammes).toEqual([
      { href: '/classes/ninjas', label: 'Forza Ninjas', ageRange: '4–6' },
      { href: '/classes/juniors', label: 'Kids / Juniors', ageRange: '7–10' },
      { href: '/classes/seniors', label: 'Forza Club', ageRange: '11+ and adults' },
      { href: '/classes', label: 'All classes' },
    ])
  })

  it('lists the About, Events, Members and Contact links as requested', () => {
    expect(headerAboutLinks).toEqual([
      { href: '/instructors', label: 'Meet the Instructors' },
      { href: '/team', label: 'Team Forza' },
      { href: '/news', label: 'Club News' },
      { href: '/gallery', label: 'Gallery' },
      { href: '/safeguarding', label: 'Safeguarding' },
      { href: '/hall-of-fame', label: 'Hall of Fame' },
    ])

    expect(headerEventsLinks[0]).toEqual({ href: '/calendar', label: 'Club Calendar' })
    expect(headerEventsLinks).toEqual([
      { href: '/calendar', label: 'Club Calendar' },
      { href: '/members/events/super-champs', label: 'Super Champs' },
      { href: '/members/events/championships', label: 'Club Championships' },
      { href: '/members/events/prep-training', label: 'Squad training' },
      { href: '/gradings', label: 'Gradings' },
    ])
    expect(headerEventsLinks.some((link) => /awards/i.test(link.href) || /awards/i.test(link.label))).toBe(false)

    expect(headerMembersLinks).toEqual([
      { href: '/members', label: 'Member Login' },
      { href: '/members/grading', label: 'Register to Grade' },
      { href: '/gradings', label: 'Belt Progression' },
      { href: '/members/licence', label: 'Licences' },
      { href: '/shop', label: 'Club Shop' },
      { href: '/downloads', label: 'Downloads' },
      { href: '/dojo-dash', label: 'Forza Game' },
    ])

    expect(headerContactLinks).toEqual([
      { href: '/contact', label: 'Contact' },
      { href: '/faq', label: 'FAQ' },
    ])
  })

  it('uses a red Book a £10 Trial button that stays visible next to the mobile toggle', () => {
    expect(TRIAL_BOOKING_HREF).toBe('/trial-class')
    expect(TRIAL_BOOKING_LABEL).toBe('Book a £10 Trial')
    expect(navbar).toContain('TRIAL_BOOKING_HREF')
    expect(navbar).toContain('TRIAL_BOOKING_LABEL')
    expect(navbar).toContain('flex items-center gap-2 shrink-0')
    expect(navbar).toContain('xl:hidden p-2')
    // The trial button sits in the header cluster, not inside the mobile drawer.
    const drawerIndex = navbar.indexOf('id="mobile-menu"')
    const trialIndex = navbar.indexOf('TRIAL_BOOKING_LABEL')
    expect(drawerIndex).toBeGreaterThan(-1)
    expect(trialIndex).toBeGreaterThan(-1)
    expect(trialIndex).toBeLessThan(drawerIndex)
    expect(navbar).not.toMatch(/free trial/i)
  })

  it('keeps keyboard and aria behaviour, and the same five groups in the mobile drawer', () => {
    expect(navbar).toContain('aria-expanded={isOpen}')
    expect(navbar).toContain('aria-haspopup="true"')
    expect(navbar).toContain('aria-controls={menuPanelId(id)}')
    expect(navbar).toContain("event.key === 'Escape'")
    expect(navbar).toContain('id="mobile-menu"')
    expect(navbar).toContain('aria-label={drawerOpen ? \'Close menu\' : \'Open menu\'}')
    expect(navbar).toContain('aria-expanded={drawerOpen}')
    expect(navbar).toContain('aria-controls="mobile-menu"')
    expect(navbar).toContain('heading="Find a Class"')
    expect(navbar).toContain('heading="About Forza"')
    expect(navbar).toContain('heading="Events"')
    expect(navbar).toContain('heading="Members"')
    expect(navbar).toContain('heading="Contact"')
    expect(navbar).toContain('hidden xl:flex items-center gap-6 flex-nowrap')
    expect(navbar).toContain('xl:hidden border-t')
    expect(navbar).not.toMatch(/hidden md:flex/)
    expect(navbar).not.toMatch(/\bmd:hidden\b/)
  })

  it('only uses relative, existing-site paths in the header', () => {
    const unique = [...new Set(headerNavHrefs)]
    for (const href of unique) {
      expect(href.startsWith('/')).toBe(true)
      expect(href).not.toMatch(/vercel\.app/i)
      expect(href).not.toMatch(/^https?:/)
    }
  })

  it('adds an FAQ link on the trial booking page', () => {
    expect(trialPage).toContain('href="/faq"')
    expect(trialPage).toMatch(/>FAQ</)
  })
})
