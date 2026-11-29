'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import AnimatedWord from '@/components/ui/AnimatedWord'
import { nearbySlideIndices } from '@/lib/opt-image'
import TrialBox, { type TrialBoxVariant } from '@/components/sections/TrialBox'

// Stacked layout (photo first, copy below) on all screens. No zoom: photos shown whole.
const HERO_ZOOM = 1.0

// Homepage carousel trimmed 10 Nov 2026 to the live-site positions Anthoni asked to keep.
// Live order was 35 slides (photos + two inserted ads). Kept display positions:
// 1, 2, 3, 4 (Book a Trial ad), 5, 7, 8, 18, 19, 22, 23 and 35 (last).
// Image files for removed slides are left in public/; only this list changed.
const photos = [
  // Added 20 Nov 2026 as the lead slide. Faces sit in the upper-middle of the photo, so keep the crop high (16:9 desktop trims top/bottom).
  { src: '/images/hero/team-medals.webp',   alt: 'Forza Karate students celebrating with medals and trophies', position: '50% 30%' },
  { src: '/hero.webp',                      alt: 'Forza Karate Club members',          position: '50% 30%' }, // live 1
  { src: '/hero2.webp',                     alt: 'Forza Karate Club competition squad', position: '50% 30%' }, // live 2
  { src: '/hero4.jpg',                      alt: 'Forza Karate Club training hall',    position: '50% 35%' }, // live 3
  { src: '/hero5.jpg',                      alt: 'Forza Karate Club competition victory', position: '50% 30%' }, // live 5
  { src: '/hero7.jpg',                      alt: 'Forza Karate Club',                  position: '50% 30%' }, // live 7
  { src: '/hero18.jpg',                     alt: 'Forza Karate Club young student',    position: '50% 30%' }, // live 8
  { src: '/team/team-group.jpg',            alt: 'Forza Karate squad group',           position: '50% 30%' }, // live 18
  { src: '/team/team-competition-01.jpg',   alt: 'Forza Karate competition',           position: '50% 30%' }, // live 19
  { src: '/hero20.jpg',                     alt: 'Forza Karate',                       position: '50% 30%' }, // live 22
  { src: '/hero21.jpg',                     alt: 'Forza Karate',                       position: '50% 30%' }, // live 23
  { src: '/hero38.jpg',                     alt: 'Forza Karate Club group',            position: '50% 30%' }, // live 35 (last)
]

type Slide =
  | { kind: 'photo'; key: string; src: string; alt: string; position?: string }
  | { kind: 'ad'; key: string; href: string; eyebrow: string; title: string; sub: string; cta: string; img: string }

const adTrial: Slide = { kind: 'ad', key: 'ad-trial', href: '/trial-class', eyebrow: 'Forza Karate Club', title: 'Beginners welcome — click here for a trial', sub: 'New to karate? All ages, no experience needed.', cta: 'Book a Trial', img: '/hero-ad-trial.webp' } // live 4

const photoSlides: Slide[] = photos.map((p, i) => ({ kind: 'photo', key: p.src, src: p.src, alt: p.alt, ...(i === 0 ? { position: p.position } : {}) }))
// Display order: team-medals lead slide, then live 1–3, trial ad, then 5, 7, 8, 18, 19, 22, 23, 35.
const slides: Slide[] = [...photoSlides.slice(0, 4), adTrial, ...photoSlides.slice(4)]

// Hero is no longer full-width on tablet/desktop: a trial box sits to its right.
const HERO_SIZES = '(max-width: 767px) 100vw, (max-width: 1280px) calc(100vw - 26rem), 860px'

function HeroCopy() {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-0.5 bg-[#C41230]" />
        <span className="text-sm font-medium text-[#C41230] uppercase tracking-wider">Forza Karate Club</span>
      </div>
      <h1 className="text-4xl md:text-6xl font-bold text-[#111111] leading-[1.1] tracking-tight mb-4 md:mb-6">
        This is where<br />our students{' '}<AnimatedWord />
      </h1>
      <p className="text-base md:text-lg text-gray-600 leading-relaxed">
        Traditional Wado Ryu karate for all ages. Two dojos across Essex — Rayleigh and Upminster.
        <span className="hidden md:inline"> Term-time classes, real progression, and a community that lasts.</span>
      </p>
    </div>
  )
}

function HeroButtons({ className }: { className?: string }) {
  return (
    <div className={className ?? 'grid grid-cols-2 gap-3 w-full'}>
      <Button asChild size="lg" className="w-full justify-center bg-[#C41230] hover:bg-[#a30f28] text-white">
        <Link href="/trial-class">Book a £10 Trial</Link>
      </Button>
      <Button asChild size="lg" className="w-full justify-center bg-white text-[#C41230] hover:bg-gray-50 border-2 border-[#C41230]">
        <Link href="/join">Join Now</Link>
      </Button>
      <Button asChild size="lg" variant="outline" className="w-full justify-center">
        <Link href="/classes">View Classes</Link>
      </Button>
      <Link href="/safeguarding" className="inline-flex items-center justify-center gap-2 px-4 h-12 rounded-2xl border border-black/12 bg-white hover:border-black/25 transition-colors text-sm font-medium">
        <Image src="/safeguarding-code-logo.webp" alt="Safeguarding Code" width={28} height={28} className="w-7 h-7 object-contain flex-shrink-0" />
        <span className="text-[#111111] leading-tight">Safeguarding Code</span>
      </Link>
    </div>
  )
}

export default function Hero({ variant = 'a' }: { variant?: TrialBoxVariant }) {
  const [current, setCurrent] = useState(0)
  const mounted = useMemo(() => nearbySlideIndices(current, slides.length), [current])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((i) => (i + 1) % slides.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [current])

  return (
    <section className="bg-white">
      <div className="mx-auto w-full max-w-[1280px] md:px-6 md:pt-6">
        {/*
          Mobile: carousel, trial box, heading, 4 buttons.
          Desktop: carousel | trial box (right of hero images)
                   heading  | 4 buttons (box stays directly above the buttons).
        */}
        <div className="flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_22rem] lg:grid-cols-[minmax(0,1fr)_26rem] md:gap-x-6 md:items-start">
          <div className="order-1 md:order-none min-w-0">
            <div className="relative w-full aspect-[4/3] md:aspect-video bg-white overflow-hidden md:rounded-2xl">
              {slides.map((slide, i) => {
                if (!mounted.has(i)) return null
                const visible = i === current
                const frame = {
                  opacity: visible ? 1 : 0,
                  zIndex: visible ? 2 : 1,
                  pointerEvents: (visible ? 'auto' : 'none') as 'auto' | 'none',
                  transition: 'opacity 0.8s ease-in-out',
                }
                return slide.kind === 'photo' ? (
                  <Image
                    key={slide.key}
                    src={slide.src}
                    alt={slide.alt}
                    fill
                    sizes={HERO_SIZES}
                    priority={i === 0}
                    aria-hidden={!visible}
                    style={{
                      objectFit: 'cover',
                      objectPosition: slide.position ?? '50% 40%',
                      transform: `scale(${HERO_ZOOM})`,
                      ...frame,
                      pointerEvents: 'none',
                      zIndex: visible ? 2 : 1,
                    }}
                  />
                ) : (
                  <Link
                    key={slide.key}
                    href={slide.href}
                    aria-label={`${slide.title} — ${slide.cta}`}
                    aria-hidden={!visible}
                    tabIndex={visible ? 0 : -1}
                    className="absolute inset-0 block bg-[#111111]"
                    style={{ ...frame, zIndex: visible ? 3 : 0, cursor: 'pointer' }}
                  >
                    <Image
                      src={slide.img}
                      alt={`${slide.title} — ${slide.cta}`}
                      fill
                      sizes={HERO_SIZES}
                      className="object-cover pointer-events-none"
                      draggable={false}
                    />
                  </Link>
                )
              })}
            </div>
            <div className="flex flex-wrap justify-center gap-1.5 py-3 px-4" aria-label="Choose photo">
              {slides.map((slide, i) => (
                <button
                  key={slide.key}
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-label={slide.kind === 'ad' ? `Show ${slide.cta} slide` : `Show slide ${i + 1}`}
                  aria-current={i === current}
                  className={`h-2 rounded-full transition-all ${i === current ? 'w-6 bg-[#C41230]' : 'w-2 bg-black/20 hover:bg-black/40'}`}
                />
              ))}
            </div>
          </div>

          <div className="order-2 md:order-none md:col-start-2 md:row-span-2 flex flex-col gap-4 max-md:contents">
            <div className="order-2 px-5 md:px-0 md:pt-0">
              <TrialBox variant={variant} />
            </div>
            <HeroButtons className="order-4 grid grid-cols-2 gap-3 w-full px-5 md:px-0 pb-8 md:pb-16" />
          </div>

          <div className="order-3 px-5 md:px-0 pt-4 pb-8 md:pb-16">
            <HeroCopy />
          </div>
        </div>
      </div>
    </section>
  )
}

/** Reads ?trialBox=b so option B can be previewed on the same draft without going live. */
export function HeroFromQuery() {
  const params = useSearchParams()
  const variant: TrialBoxVariant = params.get('trialBox') === 'b' ? 'b' : 'a'
  return <Hero variant={variant} />
}
