'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Menu, X, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import {
  headerAboutLinks,
  headerClassProgrammes,
  headerContactLinks,
  headerEventsLinks,
  headerMembersLinks,
  headerVenues,
  TRIAL_BOOKING_HREF,
  TRIAL_BOOKING_LABEL,
  type HeaderVenue,
  type SiteNavLink,
} from '@/lib/site-nav'

const linkClass = 'text-sm font-medium text-gray-600 hover:text-[#111111] transition-colors whitespace-nowrap'
const dropdownLinkClass =
  'block px-4 py-2.5 text-sm text-gray-600 hover:bg-[#fafaf9] hover:text-[#dc2626] transition-colors'
const mobileLinkClass = 'block text-sm font-medium text-gray-600 hover:text-[#dc2626] py-1.5 transition-colors'
const mobileHeadingClass = 'text-xs font-semibold text-gray-400 uppercase tracking-wider py-2'

type MenuId = 'find-a-class' | 'about' | 'events' | 'members' | 'contact'

function programmeLabel(label: string, ageRange?: string) {
  return ageRange ? `${label} (${ageRange})` : label
}

function VenueTimes({ venue, onNavigate }: { venue: HeaderVenue; onNavigate?: () => void }) {
  return (
    <div>
      <Link
        href={venue.href}
        className="text-sm font-semibold text-[#111111] hover:text-[#dc2626] transition-colors"
        onClick={onNavigate}
      >
        {venue.label}
      </Link>
      <ul className="mt-2 space-y-1.5">
        {venue.timetable.map((slot) => (
          <li key={`${venue.href}-${slot.day}-${slot.time}`} className="text-xs text-gray-500 leading-snug">
            <span className="font-medium text-gray-600">
              {slot.day} {slot.time}
            </span>
            <span className="block">{slot.desc}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null)
  const navRef = useRef<HTMLDivElement>(null)
  const reactId = useId()

  function closeMenus() {
    setOpenMenu(null)
  }

  function closeMobile() {
    setDrawerOpen(false)
    setOpenMenu(null)
  }

  function toggleMenu(id: MenuId) {
    setOpenMenu((current) => (current === id ? null : id))
  }

  useEffect(() => {
    if (!openMenu && !drawerOpen) return

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeMenus()
        if (drawerOpen) setDrawerOpen(false)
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

  function menuPanelId(id: MenuId) {
    return `${reactId}-${id}-menu`
  }

  function Dropdown({
    id,
    label,
    children,
    widthClass = 'w-56',
  }: {
    id: MenuId
    label: string
    children: ReactNode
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
          <div className="bg-white border border-black/8 rounded-xl shadow-lg overflow-hidden">{children}</div>
        </div>
      </div>
    )
  }

  const trialButton = (
    <Button asChild size="sm">
      <Link href={TRIAL_BOOKING_HREF} onClick={closeMobile}>
        {TRIAL_BOOKING_LABEL}
      </Link>
    </Button>
  )

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-black/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div ref={navRef} className="flex items-center justify-between py-1 gap-3">
          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/forza-logo.webp"
              alt="Forza Karate Club"
              width={200}
              height={80}
              className="h-[45px] md:h-[80px] w-auto object-contain"
              priority
            />
          </Link>

          <nav className="hidden xl:flex items-center gap-6 flex-nowrap" aria-label="Main">
            <Dropdown id="find-a-class" label="Find a Class" widthClass="w-[36rem] max-w-[min(36rem,calc(100vw-2rem))]">
              <div className="p-5">
                <div className="grid grid-cols-2 gap-6">
                  {headerVenues.map((venue) => (
                    <VenueTimes key={venue.href} venue={venue} onNavigate={closeMenus} />
                  ))}
                </div>
                <ul className="mt-5 pt-4 border-t border-black/5 grid grid-cols-2 gap-x-4">
                  {headerClassProgrammes.map((programme) => (
                    <li key={programme.href}>
                      <Link href={programme.href} className={dropdownLinkClass} onClick={closeMenus}>
                        {programmeLabel(programme.label, programme.ageRange)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Dropdown>

            <Dropdown id="about" label="About Forza">
              {headerAboutLinks.map((link) => (
                <Link key={link.href} href={link.href} className={dropdownLinkClass} onClick={closeMenus}>
                  {link.label}
                </Link>
              ))}
            </Dropdown>

            <Dropdown id="events" label="Events" widthClass="w-64">
              {headerEventsLinks.map((link) => (
                <Link key={link.href} href={link.href} className={dropdownLinkClass} onClick={closeMenus}>
                  {link.label}
                </Link>
              ))}
            </Dropdown>

            <Dropdown id="members" label="Members" widthClass="w-56">
              {headerMembersLinks.map((link) => (
                <Link key={link.href} href={link.href} className={dropdownLinkClass} onClick={closeMenus}>
                  {link.label}
                </Link>
              ))}
            </Dropdown>

            <Dropdown id="contact" label="Contact" widthClass="w-44">
              {headerContactLinks.map((link) => (
                <Link key={link.href} href={link.href} className={dropdownLinkClass} onClick={closeMenus}>
                  {link.label}
                </Link>
              ))}
            </Dropdown>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {trialButton}
            <button
              type="button"
              className="xl:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
              onClick={() => setDrawerOpen(!drawerOpen)}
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
        <div id="mobile-menu" className="xl:hidden border-t border-black/8 bg-white">
          <div className="px-4 py-4 flex flex-col gap-3">
            <MobileGroup heading="Find a Class">
              {headerVenues.map((venue) => (
                <div key={venue.href} className="py-2">
                  <VenueTimes venue={venue} onNavigate={closeMobile} />
                </div>
              ))}
              {headerClassProgrammes.map((programme) => (
                <Link
                  key={programme.href}
                  href={programme.href}
                  className={mobileLinkClass}
                  onClick={closeMobile}
                >
                  {programmeLabel(programme.label, programme.ageRange)}
                </Link>
              ))}
            </MobileGroup>

            <MobileGroup heading="About Forza" links={headerAboutLinks} onNavigate={closeMobile} />
            <MobileGroup heading="Events" links={headerEventsLinks} onNavigate={closeMobile} />
            <MobileGroup heading="Members" links={headerMembersLinks} onNavigate={closeMobile} />
            <MobileGroup heading="Contact" links={headerContactLinks} onNavigate={closeMobile} />
          </div>
        </div>
      )}
    </header>
  )
}

function MobileGroup({
  heading,
  links,
  children,
  onNavigate,
}: {
  heading: string
  links?: SiteNavLink[]
  children?: React.ReactNode
  onNavigate?: () => void
}) {
  return (
    <div>
      <p className={mobileHeadingClass}>{heading}</p>
      {links?.map((link) => (
        <Link key={`${heading}-${link.href}`} href={link.href} className={mobileLinkClass} onClick={onNavigate}>
          {link.label}
        </Link>
      ))}
      {children}
    </div>
  )
}
