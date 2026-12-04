import { readFileSync, existsSync } from 'fs'
import { describe, it, expect } from 'vitest'
import { headerAboutLinks } from '@/lib/site-nav'

describe('FIKC League Champions moved to fikc.co.uk', () => {
  it('removes the Forza page, nav link and sitemap entry', () => {
    expect(existsSync('app/league-champions/page.tsx')).toBe(false)
    expect(existsSync('lib/fikc-league-champions.ts')).toBe(false)
    expect(headerAboutLinks.some((link) => link.href === '/league-champions')).toBe(false)
    expect(readFileSync('app/sitemap.ts', 'utf8')).not.toContain("'/league-champions'")
  })

  it('permanently redirects /league-champions to the FIKC Hall of Fame', () => {
    const config = readFileSync('next.config.ts', 'utf8')
    expect(config).toMatch(
      /source: '\/league-champions',\s*destination: 'https:\/\/fikc\.co\.uk\/hall-of-fame',\s*permanent: true/,
    )
  })
})
