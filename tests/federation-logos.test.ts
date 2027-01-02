import { existsSync, statSync } from 'fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Navbar from '@/components/layout/Navbar'

describe('federation logos in the header', () => {
  it('links each official logo to its federation in a new tab and keeps the existing header', () => {
    const html = renderToStaticMarkup(createElement(Navbar))
    const strip = html.match(/<nav[^>]*data-testid="federation-logos"[\s\S]*?<\/nav>/)?.[0] ?? ''
    expect(strip).not.toBe('')
    for (const [id, name, href] of [
      ['wkf', 'World Karate Federation', 'https://www.wkf.net/'],
      ['ekf', 'European Karate Federation', 'https://www.europeankaratefederation.net/'],
      ['bkf', 'British Karate Federation', 'https://britishkaratefederation.com/'],
      ['ekngb', 'English Karate National Governing Body', 'https://ekngb.co.uk'],
      ['fka', 'Frontier Karate Association', 'https://www.frontierkarateassociation.co.uk'],
    ]) {
      expect(strip).toContain('href="' + href + '"')
      expect(strip).toContain('alt="' + name + ' logo"')
      const file = 'public/images/federations/' + id + '-logo.webp'
      expect(existsSync(file)).toBe(true)
      expect(statSync(file).size).toBeLessThan(40_000)
    }
    expect(strip.match(/target="_blank"/g)).toHaveLength(5)
    expect(strip.match(/rel="noopener noreferrer"/g)).toHaveLength(5)
    expect(html.indexOf('data-testid="federation-logos"')).toBeGreaterThan(html.indexOf('alt="Forza Karate Club"'))
    expect(html.indexOf('data-testid="federation-logos"')).toBeLessThan(html.indexOf('aria-label="Main"'))
    // Desktop: Forza, centred menu links, federation logos, trial button.
    expect(html).toContain('xl:grid-cols-[auto_minmax(max-content,1fr)_auto_auto]')
    expect(html).toContain('xl:order-1')
    expect(html).toContain('xl:order-2 xl:justify-center')
    expect(strip).toContain('xl:order-3')
    expect(html).toContain('xl:order-4')
    expect(html.indexOf('data-testid="federation-logos"')).toBeGreaterThan(html.indexOf('max-w-7xl mx-auto px-4'))
    expect(html).toContain('alt="Forza Karate Club"')
    expect(html).toMatch(/Book a £10 Trial/i)
    expect(html).toContain('aria-label="Open menu"')
  })
})
