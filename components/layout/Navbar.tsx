'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useId, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import { Menu, X, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  headerAboutLinks,
  headerContactLinks,
  headerEventsLinks,
  headerFindAClassLinks,
  headerMembersLinks,
  TRIAL_BOOKING_HREF,
  TRIAL_BOOKING_LABEL,
  type SiteNavLink,
} from '@/lib/site-nav'

const linkClass = 'text-sm font-medium text-gray-600 hover:text-[#111111] transition-colors whitespace-nowrap'
const dropdownLinkClass =
  'block px-4 py-2.5 text-sm text-gray-600 hover:bg-[#fafaf9] hover:text-[#dc2626] transition-colors'
const mobileLinkClass = 'flex min-h-[44px] items-center px-3 py-2.5 text-base font-medium text-gray-600 hover:text-[#dc2626] transition-colors'

import FederationLogos from '@/components/layout/FederationLogos'

type MenuId = 'find-a-class' | 'about' | 'events' | 'members' | 'contact'

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null)
  const [mobileSection, setMobileSection] = useState<MenuId | null>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const headerBarRef = useRef<HTMLDivElement>(null)
  const mobilePanelRef = useRef<HTMLElement>(null)
  const navigatingRef = useRef(false)
  const reactId = useId()
  const pathname = usePathname()
  const previousPath = useRef(pathname)

  function closeMenus() {
    setOpenMenu(null)
  }

  function closeMobile() {
    setDrawerOpen(false)
    setOpenMenu(null)
    setMobileSection(null)
  }

  function navigateMobile() {
    navigatingRef.current = true
    closeMobile()
  }

  function toggleMenu(id: MenuId) {
    setOpenMenu((current) => (current === id ? null : id))
  }

  useEffect(() => {
    if (!openMenu && !drawerOpen) return

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeMenus()
        if (drawerOpen) {
          setDrawerOpen(false)
          setMobileSection(null)
        }
      }
    }

    function onPointerDown(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        closeMenus()
      }
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [openMenu, drawerOpen])

  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname
      navigatingRef.current = true
      setDrawerOpen(false)
      setMobileSection(null)
    }
  }, [pathname])

  useEffect(() => {
    if (!drawerOpen) return

    const html = document.documentElement
    const body = document.body
    const scrollX = window.scrollX
    const scrollY = window.scrollY
    navigatingRef.current = false

    const saved = {
      htmlOverflow: html.style.overflow,
      overflow: body.style.overflow,
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
    }
    const previousOpen = html.getAttribute('data-mobile-menu-open')
    html.setAttribute('data-mobile-menu-open', 'true')
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    body.style.position = 'fixed'
    body.style.top = '-' + scrollY + 'px'
    body.style.left = '-' + scrollX + 'px'
    body.style.right = '0'
    body.style.width = '100%'

    const bar = headerBarRef.current
    const panel = mobilePanelRef.current
    const headerElement = bar?.closest('header')
    function sizePanel() {
      if (!bar || !panel) return
      // Measure from the top of the entire header to the start of the drawer.
      const height = headerElement
        ? panel.getBoundingClientRect().top - headerElement.getBoundingClientRect().top
        : bar.getBoundingClientRect().height
      panel.style.setProperty('--mobile-header-height', height + 'px')
    }
    sizePanel()
    const observer = new ResizeObserver(sizePanel)
    if (bar) observer.observe(bar)
    if (headerElement) observer.observe(headerElement)
    window.addEventListener('resize', sizePanel)
    window.visualViewport?.addEventListener('resize', sizePanel)

    const desktop = window.matchMedia('(min-width: 1280px)')
    function onDesktop(event: MediaQueryListEvent) {
      if (event.matches) {
        setDrawerOpen(false)
        setMobileSection(null)
      }
    }
    desktop.addEventListener('change', onDesktop)

    function onTouchMove(event: TouchEvent) {
      if (event.touches.length > 1) return
      if (panel && panel.contains(event.target as Node)) return
      if (event.cancelable) event.preventDefault()
    }
    document.addEventListener('touchmove', onTouchMove, { passive: false })

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', sizePanel)
      window.visualViewport?.removeEventListener('resize', sizePanel)
      desktop.removeEventListener('change', onDesktop)
      document.removeEventListener('touchmove', onTouchMove)
      if (previousOpen === null) html.removeAttribute('data-mobile-menu-open')
      else html.setAttribute('data-mobile-menu-open', previousOpen)
      html.style.overflow = saved.htmlOverflow
      body.style.overflow = saved.overflow
      body.style.position = saved.position
      body.style.top = saved.top
      body.style.left = saved.left
      body.style.right = saved.right
      body.style.width = saved.width
      if (!navigatingRef.current) {
        window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' })
      }
      navigatingRef.current = false
    }
  }, [drawerOpen])

  function menuPanelId(id: MenuId) {
    return `${reactId}-${id}-menu`
  }

  function Dropdown({
    id,
    label,
    links,
    widthClass = 'w-56',
  }: {
    id: MenuId
    label: string
    links: SiteNavLink[]
    widthClass?: string
  }) {
    const isOpen = openMenu === id
    return (
      <div
        className="relative"
        onMouseEnter={() => setOpenMenu(id)}
        onMouseLeave={() => setOpenMenu((current) => (current === id ? null : current))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node)) {
            setOpenMenu((current) => (current === id ? null : current))
          }
        }}
      >
        <button
          type="button"
          className={`flex items-center gap-1 ${linkClass}`}
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-controls={menuPanelId(id)}
          onClick={() => toggleMenu(id)}
        >
          {label}{' '}
          <ChevronDown
            className={`h-3.5 w-3.5 mt-0.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            aria-hidden
          />
        </button>
        <div
          id={menuPanelId(id)}
          className={`absolute top-full left-0 pt-2 z-50 ${widthClass} ${
            isOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
          }`}
          aria-hidden={!isOpen}
        >
          <div className="bg-white border border-black/8 rounded-xl shadow-lg overflow-hidden">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className={dropdownLinkClass} onClick={closeMenus}>
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const trialButton = (
    <Button asChild size="sm">
      <Link href={TRIAL_BOOKING_HREF} onClick={drawerOpen ? navigateMobile : closeMobile}>
        {TRIAL_BOOKING_LABEL}
      </Link>
    </Button>
  )

  return (
    <header className="site-header sticky top-0 z-50 bg-white border-b border-black/8">
      <div ref={headerBarRef} className="max-w-7xl xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-[clamp(20px,_calc(7.5vw_-_76px),_32px)]">
        <div ref={navRef} className="flex items-center justify-between py-1 gap-3 xl:grid xl:grid-cols-[auto_minmax(max-content,1fr)_auto_auto] xl:gap-0">
          <div className="flex items-center shrink-0 xl:contents">
            <Link href="/" className="flex items-center shrink-0 xl:order-1 xl:-mr-[9px]" onClick={drawerOpen ? navigateMobile : undefined}>
              <Image
                src="/forza-logo.webp"
                alt="Forza Karate Club"
                width={200}
                height={80}
                className="h-[45px] md:h-[80px] w-auto object-contain"
                priority
              />
            </Link>
            <FederationLogos />
          </div>

          <nav className="hidden xl:flex items-center xl:order-2 xl:justify-center xl:px-6 xl:gap-[clamp(24px,_calc(4.6875vw_-_36px),_36px)] flex-nowrap" aria-label="Main">
            <Dropdown id="find-a-class" label="Find a Class" links={headerFindAClassLinks} widthClass="w-56" />
            <Dropdown id="about" label="About Forza" links={headerAboutLinks} />
            <Dropdown id="events" label="Events" links={headerEventsLinks} widthClass="w-64" />
            <Dropdown id="members" label="Members" links={headerMembersLinks} />
            <Dropdown id="contact" label="Contact" links={headerContactLinks} widthClass="w-44" />
          </nav>

          <div className="flex items-center gap-2 shrink-0 xl:order-4 xl:ml-[clamp(32px,_calc(5vw_-_32px),_40px)]">
            {trialButton}
            <button
              type="button"
              className="xl:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => {
                setMobileSection(null)
                setDrawerOpen(!drawerOpen)
              }}
              aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={drawerOpen}
              aria-controls="mobile-menu"
            >
              {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {drawerOpen && (
        <nav id="mobile-menu" ref={mobilePanelRef} aria-label="Mobile" className="xl:hidden border-t border-black/8 bg-white mobile-menu-panel">
          <div className="px-4 pt-2">
            <div className="mobile-menu-federations">
              <FederationLogos inDrawer />
            </div>
            <MobileGroup id="find-a-class" heading="Find a Class" links={headerFindAClassLinks} isOpen={mobileSection === 'find-a-class'} onToggle={() => setMobileSection((current) => current === 'find-a-class' ? null : 'find-a-class')} onNavigate={navigateMobile} />
            <MobileGroup id="about" heading="About Forza" links={headerAboutLinks} isOpen={mobileSection === 'about'} onToggle={() => setMobileSection((current) => current === 'about' ? null : 'about')} onNavigate={navigateMobile} />
            <MobileGroup id="events" heading="Events" links={headerEventsLinks} isOpen={mobileSection === 'events'} onToggle={() => setMobileSection((current) => current === 'events' ? null : 'events')} onNavigate={navigateMobile} />
            <MobileGroup id="members" heading="Members" links={headerMembersLinks} isOpen={mobileSection === 'members'} onToggle={() => setMobileSection((current) => current === 'members' ? null : 'members')} onNavigate={navigateMobile} />
            <MobileGroup id="contact" heading="Contact" links={headerContactLinks} isOpen={mobileSection === 'contact'} onToggle={() => setMobileSection((current) => current === 'contact' ? null : 'contact')} onNavigate={navigateMobile} />
          </div>
        </nav>
      )}
    </header>
  )
}

function MobileGroup({
  id,
  heading,
  links,
  isOpen,
  onToggle,
  onNavigate,
}: {
  id: MenuId
  heading: string
  links: SiteNavLink[]
  isOpen: boolean
  onToggle: () => void
  onNavigate: () => void
}) {
  const panelId = 'mobile-menu-' + id
  return (
    <div className="border-b border-black/8 last:border-b-0">
      <button
        type="button"
        className="flex w-full min-h-[56px] items-center justify-between gap-3 px-1 py-3 text-left text-base font-semibold text-[#111111] touch-manipulation focus-visible:outline-2 focus-visible:outline-[#dc2626]"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
      >
        <span>{heading}</span>
        <ChevronDown className={isOpen ? 'h-5 w-5 shrink-0 text-[#dc2626] transition-transform rotate-180' : 'h-5 w-5 shrink-0 text-[#dc2626] transition-transform'} aria-hidden />
      </button>
      <div id={panelId} hidden={!isOpen} className={isOpen ? 'pb-3 pt-1' : ''}>
        {isOpen && (
          <div className="rounded-xl bg-[#fafaf9] py-1">
            {links.map((link) => (
              <Link key={heading + '-' + link.href} href={link.href} className={mobileLinkClass} onClick={onNavigate}>
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
