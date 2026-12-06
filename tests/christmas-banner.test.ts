import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'fs'
import {
  CHRISTMAS_ENABLED,
  CHRISTMAS_MESSAGE,
  CHRISTMAS_SEASON_END,
  CHRISTMAS_SEASON_START,
  isWithinChristmasSeason,
  shouldShowChristmasDecorations,
} from '@/lib/christmas'

const banner = readFileSync('components/christmas/ChristmasBanner.tsx', 'utf8')
const decorations = readFileSync('components/christmas/ChristmasDecorations.tsx', 'utf8')
const css = readFileSync('components/christmas/christmas.css', 'utf8')
const homepage = readFileSync('app/page.tsx', 'utf8')
const config = readFileSync('lib/christmas.ts', 'utf8')

describe('Christmas message and assets', () => {
  it('uses the exact requested message', () => {
    expect(CHRISTMAS_MESSAGE).toBe('Merry Christmas to all members')
    expect(banner).toContain('CHRISTMAS_MESSAGE')
    expect(banner).not.toMatch(/Merry Christmas to all members!/)
  })

  it('does not use forbidden wording', () => {
    const files = [banner, decorations, css, config]
    for (const source of files) {
      expect(source).not.toMatch(/Club Honbu/)
      expect(source).not.toMatch(/free trial/i)
    }
  })

  it('ships the snowman, Father Christmas and reindeer images', () => {
    expect(existsSync('public/christmas/snowman-gi.webp')).toBe(true)
    expect(existsSync('public/christmas/santa.webp')).toBe(true)
    expect(existsSync('public/christmas/reindeer.webp')).toBe(true)
    expect(banner).toContain('/christmas/snowman-gi.webp')
    expect(banner).toContain('/christmas/santa.webp')
    expect(banner).toContain('/christmas/reindeer.webp')
  })
})

describe('Homepage wiring', () => {
  it('renders the banner and decorations on the homepage', () => {
    expect(homepage).toContain("import ChristmasBanner from '@/components/christmas/ChristmasBanner'")
    expect(homepage).toContain("import ChristmasDecorations from '@/components/christmas/ChristmasDecorations'")
    expect(homepage).toContain('<ChristmasBanner />')
    expect(homepage).toContain('<ChristmasDecorations />')
  })

  it('hides the decorations when the season check is off', () => {
    expect(banner).toContain('shouldShowChristmasDecorations()')
    expect(decorations).toContain('shouldShowChristmasDecorations()')
  })

  it('keeps side characters off small screens and ignores pointer events', () => {
    expect(banner).toContain('pointer-events-none')
    expect(banner).toMatch(/hidden[\s\S]*lg:block/)
    expect(css).toContain('pointer-events: none')
  })

  it('respects prefers-reduced-motion for falling snow', () => {
    expect(css).toContain('prefers-reduced-motion')
    expect(css).toMatch(/prefers-reduced-motion:\s*reduce/)
  })
})

describe('Season window and off switch', () => {
  it('runs from 1 December to 6 January inclusive, in UK time', () => {
    expect(CHRISTMAS_SEASON_START).toEqual({ month: 12, day: 1 })
    expect(CHRISTMAS_SEASON_END).toEqual({ month: 1, day: 6 })

    expect(isWithinChristmasSeason(new Date('2026-11-30T23:59:59Z'))).toBe(false)
    expect(isWithinChristmasSeason(new Date('2026-12-01T00:00:00Z'))).toBe(true)
    expect(isWithinChristmasSeason(new Date('2026-12-25T12:00:00Z'))).toBe(true)
    expect(isWithinChristmasSeason(new Date('2027-01-06T23:59:59Z'))).toBe(true)
    expect(isWithinChristmasSeason(new Date('2027-01-07T00:00:00Z'))).toBe(false)
    expect(isWithinChristmasSeason(new Date('2026-06-15T12:00:00Z'))).toBe(false)
  })

  it('CHRISTMAS_ENABLED is off, and passing true still shows decorations in season', () => {
    expect(CHRISTMAS_ENABLED).toBe(false)
    expect(shouldShowChristmasDecorations(new Date('2026-12-04T12:00:00Z'))).toBe(false)
    expect(shouldShowChristmasDecorations(new Date('2026-12-04T12:00:00Z'), true)).toBe(true)
    expect(shouldShowChristmasDecorations(new Date('2026-12-04T12:00:00Z'), false)).toBe(false)
    expect(shouldShowChristmasDecorations(new Date('2026-06-15T12:00:00Z'), true)).toBe(false)
    expect(config).toContain('export const CHRISTMAS_ENABLED')
  })
})
