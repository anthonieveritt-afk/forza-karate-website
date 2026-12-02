'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Menu, X, ChevronDown, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { membersCoreLinks, membersEventLinks as eventLinks, externalProps } from '@/lib/members/links'
import { siteNavColumns } from '@/lib/site-nav'

const linkClass = 'text-sm font-medium text-gray-600 hover:text-[#111111] transition-colors whitespace-nowrap'
const dropdownLinkClass =
  'block px-4 py-2.5 text-sm text-gray-600 hover:bg-[#fafaf9] hover:text-[#dc2626] transition-colors'
const megaLinkClass = 'block py-1 text-sm text-gray-600 hover:text-[#dc2626] transition-colors'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [eventsOpen, setEventsOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const megaRef = useRef<HTMLDivElement>(null)

  function closeMobile() {
    setOpen(false)
    setEventsOpen(false)
  }

  function closeMega() {
    setMegaOpen(false)
  }

  useEffect(() => {
    if (!megaOpen) return

    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') closeMega()
    }

    function onPointerDown(event: MouseEvent) {
      if (megaRef.current && !megaRef.current.contains(event.target as Node)) {
        closeMega()
      }
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [megaOpen])

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-black/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-1">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image src="/forza-logo.webp" alt="Forza Karate Club" width={200} height={80} className="h-[45px] md:h-[80px] w-auto object-contain" priority />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden xl:flex items-center gap-7 flex-nowrap" aria-label="Main">
            <div
              ref={megaRef}
              className="relative flex items-center gap-7"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                  closeMega()
                }
              }}
            >
              {siteNavColumns.map((column) => (
                <button
                  key={column.heading}
                  type="button"
                  className={`flex items-center gap-1 ${linkClass}`}
                  aria-expanded={megaOpen}
                  aria-haspopup="true"
                  aria-controls="site-mega-menu"
                  onClick={() => setMegaOpen((current) => !current)}
                  onFocus={() => setMegaOpen(true)}
                >
                  {column.heading} <ChevronDown className={`h-3.5 w-3.5 mt-0.5 transition-transform ${megaOpen ? 'rotate-180' : ''}`} aria-hidden />
                </button>
              ))}

              <div
                id="site-mega-menu"
                className={`absolute top-full left-1/2 -translate-x-1/2 pt-2 w-[46rem] max-w-[min(46rem,calc(100vw-2rem))] z-50 ${
                  megaOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
                }`}
                aria-hidden={!megaOpen}
              >
                <div className="bg-white border border-black/8 rounded-xl shadow-lg overflow-hidden grid grid-cols-3 p-5">
                  {siteNavColumns.map((column) => (
                    <div key={column.heading} role="group" aria-labelledby={`mega-${column.heading}`} className="px-4">
                      <p id={`mega-${column.heading}`} className="text-sm font-semibold text-[#111111] mb-3">
                        {column.heading}
                      </p>
                      <ul className="space-y-1">
                        {column.links.map((link) => (
                          <li key={link.href}>
                            <Link href={link.href} className={megaLinkClass}>
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Members dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-[#111111] transition-colors whitespace-nowrap">
                Members <ChevronDown className="h-3.5 w-3.5 mt-0.5" />
              </button>
              <div className="absolute top-full left-0 mt-2 w-56 bg-white border border-black/8 rounded-xl shadow-lg overflow-visible opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50">

                {/* Core links */}
                {membersCoreLinks.map(link => (
                  <Link key={link.href} href={link.href} {...externalProps(link)} className={dropdownLinkClass}>
                    {link.label}{link.external && <span aria-hidden> ↗</span>}
                  </Link>
                ))}

                {/* Events sub-menu */}
                <div className="relative group/events border-t border-black/5">
                  <button className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-gray-600 hover:bg-[#fafaf9] hover:text-[#dc2626] transition-colors">
                    <span className="flex items-center gap-1"><ChevronLeft className="h-3.5 w-3.5" />Events</span>
                  </button>
                  <div className="absolute right-full top-0 mr-1 w-64 bg-white border border-black/8 rounded-xl shadow-lg overflow-hidden opacity-0 invisible group-hover/events:opacity-100 group-hover/events:visible transition-all duration-150">
                    {eventLinks.map(link => (
                      <Link key={link.href} href={link.href} {...externalProps(link)} className={dropdownLinkClass}>
                        {link.label}{link.external && <span aria-hidden> ↗</span>}
                      </Link>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          </nav>

          {/* CTA */}
          <div className="hidden xl:block">
            <Button asChild size="sm"><Link href="/trial-class">Book a Trial</Link></Button>
          </div>

          {/* Mobile toggle */}
          <button
            className="xl:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {open && (
        <div id="mobile-menu" className="xl:hidden border-t border-black/8 bg-white">
          <div className="px-4 py-4 flex flex-col gap-3">
            {siteNavColumns.map((column) => (
              <div key={column.heading}>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider py-2">{column.heading}</p>
                {column.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="block text-sm font-medium text-gray-600 hover:text-[#dc2626] py-1.5 transition-colors"
                    onClick={closeMobile}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            ))}

            <div className="pt-1 border-t border-black/5">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider py-2">Members</p>
              {membersCoreLinks.map(link => (
                <Link key={link.href} href={link.href} {...externalProps(link)} className="block text-sm font-medium text-gray-600 hover:text-[#dc2626] py-1.5 transition-colors" onClick={closeMobile}>
                  {link.label}{link.external && <span aria-hidden> ↗</span>}
                </Link>
              ))}

              {/* Events accordion on mobile */}
              <button
                className="w-full flex items-center justify-between text-sm font-medium text-gray-600 py-1.5 mt-1"
                onClick={() => setEventsOpen(!eventsOpen)}
              >
                <span>Events</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${eventsOpen ? 'rotate-180' : ''}`} />
              </button>
              {eventsOpen && (
                <div className="pl-3 border-l border-black/8 ml-1 mt-1 space-y-1">
                  {eventLinks.map(link => (
                    <Link key={link.href} href={link.href} {...externalProps(link)} className="block text-sm text-gray-500 hover:text-[#dc2626] py-1 transition-colors" onClick={closeMobile}>
                      {link.label}{link.external && <span aria-hidden> ↗</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2">
              <Button asChild size="sm" className="w-full">
                <Link href="/trial-class" onClick={closeMobile}>Book a Trial</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
