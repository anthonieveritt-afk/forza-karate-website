import { readFileSync } from 'fs'
import { describe, it, expect, vi, afterEach } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

vi.mock('next/navigation', () => ({ usePathname: () => '/', useRouter: () => ({ push() {}, prefetch() {} }) }))

import Navbar from '@/components/layout/Navbar'
import {
  headerAboutLinks,
  headerContactLinks,
  headerEventsLinks,
  headerFindAClassLinks,
  headerMembersLinks,
} from '@/lib/site-nav'

const navbar = readFileSync('components/layout/Navbar.tsx', 'utf8')
const css = readFileSync('app/globals.css', 'utf8')
const mobile = navbar.slice(navbar.indexOf('id="mobile-menu"'))

afterEach(() => vi.restoreAllMocks())

describe('mobile menu accordion', () => {
  it('starts with the drawer closed and every section collapsed', () => {
    const html = renderToStaticMarkup(createElement(Navbar))
    expect(html).toContain('Book a £10 Trial')
    expect(html).toContain('aria-label="Open menu"')
    expect(html).not.toContain('id="mobile-menu"')
    expect(navbar).toContain('const [mobileSection, setMobileSection] = useState<MenuId | null>(null)')
    expect(html).not.toMatch(/free trial|Club Honbu/i)
  })

  it('renders accessible accordion buttons with chevrons and closes other sections', () => {
    expect(mobile).toContain('type="button"')
    expect(mobile).toContain('aria-expanded={isOpen}')
    expect(mobile).toContain('aria-controls={panelId}')
    expect(mobile).toContain('min-h-[56px]')
    expect(mobile).toContain('<ChevronDown')
    expect(mobile).toContain("setMobileSection((current) => current === 'about' ? null : 'about')")
    expect(navbar.match(/heading="/g)).toHaveLength(5)
  })

  it('preserves all mobile links and closes the menu when any link is followed', () => {
    for (const [name, links] of Object.entries({
      headerAboutLinks,
      headerContactLinks,
      headerEventsLinks,
      headerFindAClassLinks,
      headerMembersLinks,
    })) {
      expect(links.length).toBeGreaterThan(0)
      expect(mobile).toContain('links={' + name + '}')
    }
    const groups = { headerFindAClassLinks, headerAboutLinks, headerEventsLinks, headerMembersLinks, headerContactLinks }
    expect(Object.values(groups).flat()).toHaveLength(23)
    expect(mobile).toContain('links.map((link) =>')
    expect(mobile).toContain('<Link key={heading + \'-\' + link.href} href={link.href} className={mobileLinkClass} onClick={onNavigate}>')
    expect(mobile.match(/onNavigate=\{navigateMobile\}/g)).toHaveLength(5)
    expect(navbar).toContain('if (previousPath.current !== pathname)')
    expect(navbar).toContain('<Link href="/" className="flex items-center shrink-0 xl:order-1 xl:-mr-[9px]" onClick={drawerOpen ? navigateMobile : undefined}>')
    expect(mobile).not.toMatch(/free trial|Club Honbu/i)
  })

  it('scrolls inside the dynamic viewport and locks and restores page scrolling', () => {
    expect(css).toContain('height: calc(100dvh - var(--mobile-header-height, 54px))')
    expect(css).toContain('overflow-y: auto')
    expect(css).toContain('overscroll-behavior: contain')
    expect(css).toContain('padding-bottom: calc(env(safe-area-inset-bottom, 0px) + 3rem)')
    expect(css).toContain("html[data-mobile-menu-open='true'] [data-music-player]")
    expect(readFileSync('components/layout/MusicPlayer.tsx', 'utf8').match(/data-music-player/g)).toHaveLength(2)
    expect(navbar).toContain("body.style.position = 'fixed'")
    expect(navbar).toContain('body.style.position = saved.position')
    expect(navbar).toContain('body.style.overflow = saved.overflow')
    expect(navbar).toContain("window.matchMedia('(min-width: 1280px)')")
    expect(navbar).toContain('hidden xl:flex items-center xl:order-2 xl:justify-center xl:px-6 xl:gap-[clamp(24px,_calc(4.6875vw_-_36px),_36px)] flex-nowrap')
  })
  it('shows federation logos at the top of the phone menu and sizes the drawer below the whole header', () => {
    expect(mobile).toContain('<FederationLogos inDrawer />')
    expect(mobile.indexOf('<FederationLogos inDrawer />')).toBeLessThan(mobile.indexOf('<MobileGroup'))
    expect(navbar).toContain("const headerElement = bar?.closest('header')")
    expect(navbar).toContain('panel.getBoundingClientRect().top - headerElement.getBoundingClientRect().top')
    expect(navbar).toContain('<FederationLogos />')
  })

})
