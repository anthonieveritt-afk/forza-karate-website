'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { Menu, X, ChevronDown, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { membersCoreLinks, membersEventLinks as eventLinks, externalProps } from '@/lib/members/links'

const navLinks = [
  { href: '/classes',  label: 'Classes' },
  { href: '/dojos',    label: 'Dojos' },
  { href: '/gradings', label: 'Gradings' },
  { href: '/team',     label: 'Team' },
  { href: '/gallery',  label: 'Gallery' },
  { href: '/news',     label: 'Latest news' },
  { href: '/shop',     label: 'Shop' },
  { href: '/dojo-dash', label: 'Forza Game' },
  { href: '/downloads', label: 'Downloads' },
  { href: '/faq',      label: 'FAQ' },
]


export default function Navbar() {
  const [open, setOpen]         = useState(false)
  const [eventsOpen, setEventsOpen] = useState(false)
  // Desktop Members menu: opens on click / Enter / Space / ArrowDown (and still on hover with a mouse).
  const [membersMenuOpen, setMembersMenuOpen] = useState(false)
  const [eventsMenuOpen, setEventsMenuOpen] = useState(false)
  const membersRef = useRef<HTMLDivElement>(null)
  const membersBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!membersMenuOpen) return
    const onDown = (e: MouseEvent) => {
      if (membersRef.current && !membersRef.current.contains(e.target as Node)) { setMembersMenuOpen(false); setEventsMenuOpen(false) }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMembersMenuOpen(false); setEventsMenuOpen(false); membersBtnRef.current?.focus() }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [membersMenuOpen])

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-black/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-1">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <Image src="/forza-logo.webp" alt="Forza Karate Club" width={200} height={80} className="h-[45px] md:h-[80px] w-auto object-contain" priority />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden xl:flex items-center gap-7 flex-nowrap">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} className="text-sm font-medium text-gray-600 hover:text-[#111111] transition-colors whitespace-nowrap">
                {link.label}
              </Link>
            ))}

            {/* Members dropdown (Forza Club Honbu) */}
            <div
              ref={membersRef}
              className="relative group"
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) { setMembersMenuOpen(false); setEventsMenuOpen(false) } }}
            >
              <button
                ref={membersBtnRef}
                type="button"
                aria-haspopup="true"
                aria-expanded={membersMenuOpen}
                aria-controls="members-menu"
                onClick={() => setMembersMenuOpen(o => !o)}
                onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setMembersMenuOpen(true) } }}
                className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-[#111111] transition-colors whitespace-nowrap"
              >
                Forza Club Honbu <ChevronDown className="h-3.5 w-3.5 mt-0.5" aria-hidden="true" />
              </button>
              <div id="members-menu" className={`absolute top-full left-0 mt-2 w-56 bg-white border border-black/8 rounded-xl shadow-lg overflow-visible transition-all duration-150 z-50 group-hover:opacity-100 group-hover:visible ${membersMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>

                {/* Core links */}
                {membersCoreLinks.map(link => (
                  <Link key={link.href} href={link.href} {...externalProps(link)} onClick={() => setMembersMenuOpen(false)} className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-[#fafaf9] hover:text-[#dc2626] transition-colors">
                    {link.label}{link.external && <span aria-hidden> ↗</span>}
                  </Link>
                ))}

                {/* Events sub-menu */}
                <div className="relative group/events border-t border-black/5">
                  <button
                    type="button"
                    aria-haspopup="true"
                    aria-expanded={eventsMenuOpen}
                    onClick={() => setEventsMenuOpen(o => !o)}
                    onKeyDown={(e) => { if (e.key === 'ArrowLeft') { e.preventDefault(); setEventsMenuOpen(true) } }}
                    className="w-full flex items-center justify-between px-4 py-2.5 text-sm text-gray-600 hover:bg-[#fafaf9] hover:text-[#dc2626] transition-colors"
                  >
                    <span className="flex items-center gap-1"><ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />Events</span>
                  </button>
                  <div className={`absolute right-full top-0 mr-1 w-64 bg-white border border-black/8 rounded-xl shadow-lg overflow-hidden transition-all duration-150 group-hover/events:opacity-100 group-hover/events:visible ${eventsMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible'}`}>
                    {eventLinks.map(link => (
                      <Link key={link.href} href={link.href} {...externalProps(link)} onClick={() => { setMembersMenuOpen(false); setEventsMenuOpen(false) }} className="block px-4 py-2.5 text-sm text-gray-600 hover:bg-[#fafaf9] hover:text-[#dc2626] transition-colors">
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
          <button className="xl:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors" onClick={() => setOpen(!open)} aria-label="Toggle menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile nav */}
      {open && (
        <div className="xl:hidden border-t border-black/8 bg-white">
          <div className="px-4 py-4 flex flex-col gap-3">
            {navLinks.map(link => (
              <Link key={link.href} href={link.href} className="text-sm font-medium text-gray-600 hover:text-[#111111] py-1 transition-colors" onClick={() => setOpen(false)}>
                {link.label}
              </Link>
            ))}

            <div className="pt-1 border-t border-black/5">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider py-2">Forza Club Honbu</p>
              {membersCoreLinks.map(link => (
                <Link key={link.href} href={link.href} {...externalProps(link)} className="block text-sm font-medium text-gray-600 hover:text-[#dc2626] py-1.5 transition-colors" onClick={() => setOpen(false)}>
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
                    <Link key={link.href} href={link.href} {...externalProps(link)} className="block text-sm text-gray-500 hover:text-[#dc2626] py-1 transition-colors" onClick={() => setOpen(false)}>
                      {link.label}{link.external && <span aria-hidden> ↗</span>}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2">
              <Button asChild size="sm" className="w-full">
                <Link href="/trial-class" onClick={() => setOpen(false)}>Book a Trial</Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
