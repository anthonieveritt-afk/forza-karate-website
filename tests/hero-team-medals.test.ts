import { existsSync, readFileSync, statSync } from 'fs'
import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Hero from '@/components/sections/Hero'
import { HERO_VIDEO_BASE } from '@/lib/hero-video'

describe('homepage video hero', () => {
  const hero = readFileSync('components/sections/Hero.tsx', 'utf8')

  it('uses the highlight reel with a poster, autoplay, muted looping and inline playback', () => {
    for (const attr of ['autoPlay', 'muted={!sound}', 'loop', 'playsInline', 'poster={poster}', 'preload="metadata"']) {
      expect(hero).toContain(attr)
    }
    expect(hero).not.toContain('const photos = [')
    expect(hero).not.toContain('Choose photo')
    expect(hero).toContain('(prefers-reduced-motion: reduce)')
    expect(hero).toContain('/reel-720p.mp4')
    expect(hero).toContain('/reel-1080p.mp4')
  })

  it('keeps the £10 trial link and the other hero actions', () => {
    const html = renderToStaticMarkup(createElement(Hero))
    expect(html).toMatch(/<a[^>]*href="\/trial-class"[^>]*>Book your £10 trial<\/a>/)
    for (const href of ['/join', '/classes', '/safeguarding']) expect(html).toContain('href="' + href + '"')
    expect(html).not.toMatch(/free trial|Club Honbu/i)
    // The server output is a still poster; video loads only after checking motion preferences.
    expect(html).toContain('hero-poster')
    expect(html).not.toContain('<video')
  })

  it('places all four hero actions together beside the primary trial button', () => {
    const html = renderToStaticMarkup(createElement(Hero))
    const group = html.match(/<div class="video-hero-actions" data-testid="hero-actions">([\s\S]*?)<\/div>/)?.[1]
    expect(group).toBeDefined()
    const links = [...group!.matchAll(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)]
      .map((m) => ({ href: m[1], text: m[2].replace(/<[^>]*>/g, '') }))
    expect(links).toEqual([
      { href: '/trial-class', text: 'Book your £10 trial' },
      { href: '/join', text: 'Join Now' },
      { href: '/classes', text: 'View Classes' },
      { href: '/safeguarding', text: 'Safeguarding Code' },
    ])
    expect(group).toContain('video-hero-action-primary')
    expect(group!.match(/video-hero-action-secondary/g)).toHaveLength(3)
    for (const href of ['/join', '/classes', '/safeguarding']) {
      expect(html.split('href="' + href + '"')).toHaveLength(2)
      expect(existsSync('app' + href + '/page.tsx')).toBe(true)
    }
    expect(html).not.toContain('vercel.app')
  })

  it('shows the whole wide video on mobile and portrait screens and keeps the desktop full-screen hero', () => {
    const css = readFileSync('app/globals.css', 'utf8')
    const html = renderToStaticMarkup(createElement(Hero))
    expect(html).toMatch(/data-testid="hero-media-frame"[\s\S]*data-testid="hero-poster"/)
    const start = css.indexOf('@media (max-width: 768px), (orientation: portrait)')
    expect(start).toBeGreaterThan(-1)
    const responsive = css.slice(start)
    expect(responsive).toMatch(/\.video-hero \.video-hero-frame\s*\{[^}]*aspect-ratio: 16 \/ 9/)
    expect(responsive).toContain('object-fit: contain')
    expect(responsive).toMatch(/\.video-hero \.video-hero-content\s*\{[^}]*background-color: #111111/)
    const desktop = css.slice(css.indexOf('/* Homepage video hero fills'), start)
    expect(desktop).toContain('height: 100vh')
    expect(desktop).toMatch(/\.video-hero-media\s*\{\s*object-fit: cover/)
    expect(hero).toContain('video-hero-media absolute inset-0 h-full w-full object-cover object-center')
  })

  it('keeps the hosted media lightweight', () => {
    for (const [name, limit] of [
      ['reel-1080p.mp4', 20_000_000],
      ['reel-720p.mp4', 10_000_000],
      ['poster.jpg', 300_000],
    ] as const) {
      const path = 'public' + HERO_VIDEO_BASE + '/' + name
      expect(existsSync(path)).toBe(true)
      expect(statSync(path).size).toBeLessThanOrEqual(limit)
    }
  })
  it('keeps desktop and tablet actions aligned and moves the phone music player clear', () => {
    const css = readFileSync('app/globals.css', 'utf8')
    const aligned = css.slice(css.indexOf('/* Keep desktop and tablet hero actions'))
    expect(aligned).toContain('@media (min-width: 640px)')
    expect(aligned).toContain('flex-wrap: nowrap')
    expect(aligned).toContain('align-items: center')
    expect(aligned).toContain('height: 48px')
    const music = readFileSync('components/layout/MusicPlayer.tsx', 'utf8')
    expect(music).toContain('[data-testid="hero-actions"] a, .video-hero-controls button')
    expect(music).toContain('ref={playerRef}')
  })

})
