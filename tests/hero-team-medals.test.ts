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
})
