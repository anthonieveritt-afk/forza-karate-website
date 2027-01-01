'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import AnimatedWord from '@/components/ui/AnimatedWord'
import { HERO_VIDEO_BASE } from '@/lib/hero-video'

const poster = HERO_VIDEO_BASE + '/poster.jpg'
const MOBILE_QUERY = '(max-width: 767px), (max-height: 500px) and (pointer: coarse)'

type VideoMode = 'pending' | 'poster' | 'mobile' | 'desktop'

export default function Hero() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<VideoMode>('pending')
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false)
  const [sound, setSound] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobile = window.matchMedia(MOBILE_QUERY)
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection

    function update() {
      if (reduced.matches || connection?.saveData) {
        setMode('poster')
      } else {
        setMode(mobile.matches ? 'mobile' : 'desktop')
      }
      setStarted(false)
      setPlaying(false)
      setSound(false)
    }

    update()
    reduced.addEventListener('change', update)
    mobile.addEventListener('change', update)
    return () => {
      reduced.removeEventListener('change', update)
      mobile.removeEventListener('change', update)
    }
  }, [])

  useEffect(() => {
    const video = videoRef.current
    if (!video || mode === 'pending' || mode === 'poster') return
    video.defaultMuted = true
    video.muted = true
    video.play().catch(() => {
      // Autoplay can be blocked by the browser; the poster and play button remain.
      setPlaying(false)
    })
  }, [mode])

  useEffect(() => {
    const hero = heroRef.current
    const header = document.querySelector<HTMLElement>('body > header, body header')
    if (!hero || !header) return
    const update = () => {
      hero.style.setProperty('--video-hero-header', header.getBoundingClientRect().height + 'px')
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  function toggleSound(event: MouseEvent<HTMLButtonElement>) {
    const video = event.currentTarget.closest('[data-testid="video-hero"]')?.querySelector('video')
    if (!video) return
    const next = video.muted
    video.muted = !next
    setSound(next)
    if (next) {
      // Avoid playing the site's background music over the highlight reel.
      document.querySelectorAll('audio').forEach((audio) => {
        if (!audio.paused) {
          const pause = document.querySelector<HTMLButtonElement>('button[aria-label="Pause music"]')
          if (pause) pause.click()
          else audio.pause()
        }
      })
    }
    if (next && video.paused) {
      video.play().catch(() => setPlaying(false))
    }
  }

  function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) video.play().catch(() => setPlaying(false))
    else video.pause()
  }

  const showVideo = (mode === 'mobile' || mode === 'desktop') && !failed

  return (
    <section className="bg-white overflow-hidden">
      <div ref={heroRef} className="video-hero relative isolate w-full bg-[#111111] overflow-hidden" data-testid="video-hero">
        <div className="video-hero-frame" data-testid="hero-media-frame">
          <Image
            src={poster}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
            data-testid="hero-poster"
          />
          {showVideo && (
            <video
              key={mode}
              ref={videoRef}
              className="video-hero-media absolute inset-0 h-full w-full object-cover object-center"
              style={{ opacity: started ? 1 : 0 }}
              poster={poster}
              autoPlay
              muted={!sound}
              loop
              playsInline
              preload="metadata"
              disablePictureInPicture
              aria-label="Forza Karate Club highlight reel"
              onPlaying={() => {
                setStarted(true)
                setPlaying(true)
              }}
              onPause={() => setPlaying(false)}
              onError={() => {
                setFailed(true)
                setPlaying(false)
              }}
            >
              <source
                src={HERO_VIDEO_BASE + (mode === 'mobile' ? '/reel-720p.mp4' : '/reel-1080p.mp4')}
                media={mode === 'mobile' ? MOBILE_QUERY : '(min-width: 768px)'}
                type="video/mp4"
                onError={() => {
                  setFailed(true)
                  setPlaying(false)
                }}
              />
            </video>
          )}

        </div>

        <div aria-hidden="true" className="video-hero-overlay pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/15" />

        {showVideo && (
          <div className="video-hero-controls absolute right-4 md:right-8 z-20 flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={playing ? 'Pause video' : 'Play video'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-black/60 text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-white"
            >
              {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={sound}
              aria-label={sound ? 'Turn sound off' : 'Turn sound on'}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/30 bg-black/60 px-4 text-sm font-medium text-white hover:bg-black/80 focus-visible:outline-2 focus-visible:outline-white"
            >
              {sound ? <Volume2 className="h-4 w-4" aria-hidden /> : <VolumeX className="h-4 w-4" aria-hidden />}
              {sound ? 'Sound on' : 'Sound off'}
            </button>
          </div>
        )}

        <div className="video-hero-content relative z-10 mx-auto flex h-full w-full max-w-[1280px] flex-col justify-end px-5 md:px-8">
          <div className="max-w-2xl lg:max-w-4xl text-white">
            <div className="video-hero-eyebrow flex items-center gap-2 mb-4">
              <div className="w-8 h-0.5 bg-[#ef4444]" />
              <span className="text-sm font-medium uppercase tracking-wider">Forza Karate Club</span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.1] tracking-tight mb-4 md:mb-5 drop-shadow">
              This is where<br />our students{' '}<AnimatedWord light />
            </h1>
            <p className="max-w-xl text-sm sm:text-base md:text-lg text-white/95 leading-relaxed mb-5 md:mb-6">
              Traditional Wado Ryu karate for all ages. Two dojos across Essex — Rayleigh and Upminster.
              <span className="hidden md:inline"> Term-time classes, real progression, and a community that lasts.</span>
            </p>
            <Link
              href="/trial-class"
              data-testid="hero-trial"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#C41230] px-7 py-3 text-base font-semibold text-white shadow-lg hover:bg-[#a30f28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Book your £10 trial
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-[1280px] px-5 md:px-6 py-5">
        <div className="grid grid-cols-2 gap-3 md:flex md:flex-wrap">
          <Button asChild size="lg" className="w-full md:w-auto justify-center bg-white text-[#C41230] hover:bg-gray-50 border-2 border-[#C41230]">
            <Link href="/join">Join Now</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full md:w-auto justify-center">
            <Link href="/classes">View Classes</Link>
          </Button>
          <Link href="/safeguarding" className="col-span-2 inline-flex items-center justify-center gap-2 px-4 h-12 rounded-full border border-black/12 bg-white hover:border-black/25 transition-colors text-sm font-medium">
            <Image src="/safeguarding-code-logo.webp" alt="Safeguarding Code" width={28} height={28} className="w-7 h-7 object-contain flex-shrink-0" />
            <span className="text-[#111111] leading-tight">Safeguarding Code</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
