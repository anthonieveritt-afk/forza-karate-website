import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'

const gallery = readFileSync('app/gallery/page.tsx', 'utf8')

describe('Gallery full-size lightbox', () => {
  it('loads the opened photo eagerly so later photos are not left blank', () => {
    const lightboxStart = gallery.indexOf('{/* Full-size lightbox */}')
    expect(lightboxStart).toBeGreaterThan(-1)
    const lightbox = gallery.slice(lightboxStart)

    expect(lightbox).toContain('lightbox.url')
    expect(lightbox).toContain('key={lightbox.id}')
    expect(lightbox).toContain('heicProxySrc')
    expect(lightbox).toMatch(/<img/)
    expect(lightbox).not.toMatch(/\n\s+fill\s*\n/)
    expect(lightbox).not.toContain('SmartImage')
    expect(lightbox).not.toMatch(/loading=["']lazy["']/)
    expect(lightbox).not.toMatch(/free trial/i)
    expect(lightbox).not.toContain('Club Honbu')
  })

  it('still uses the 800px thumbnail in the album grid, not the 1600px copy', () => {
    expect(gallery).toContain('src={photo.thumbUrl ?? photo.url}')
  })
})
