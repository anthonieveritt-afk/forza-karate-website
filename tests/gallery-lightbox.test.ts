import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'
import {
  coverSources,
  fullSources,
  galleryHref,
  neighbourIndex,
  parseGalleryRoute,
  retryUrl,
  thumbSources,
  uniqueSources,
} from '@/lib/gallery-images'

const gallery = readFileSync('app/gallery/page.tsx', 'utf8')
const image = readFileSync('components/gallery/GalleryImage.tsx', 'utf8')

const R2 = 'https://pub-119c569153c84794919525fc33906a2c.r2.dev'
const photo = {
  url: `${R2}/albums/18/1-IMG_2535-w1600.webp`,
  thumbUrl: `${R2}/albums/18/1-IMG_2535-w800.webp`,
  originalUrl: `${R2}/originals/albums/18/1-IMG_2535.jpeg`,
}

describe('gallery image fallbacks', () => {
  it('tries thumbnail, then the full copy, then the original for grid tiles', () => {
    expect(thumbSources(photo)).toEqual([photo.thumbUrl, photo.url, photo.originalUrl])
  })

  it('tries the full copy, then the original, then the thumbnail in the viewer', () => {
    expect(fullSources(photo)).toEqual([photo.url, photo.originalUrl, photo.thumbUrl])
  })

  it('uses the cover thumbnail, then the cover photo, for album covers', () => {
    expect(coverSources({ coverThumbUrl: 'https://x/t.webp', coverPhotoUrl: 'https://x/f.webp' })).toEqual([
      'https://x/t.webp',
      'https://x/f.webp',
    ])
    expect(coverSources({ coverPhotoUrl: 'https://x/f.webp', coverThumbUrl: null })).toEqual(['https://x/f.webp'])
  })

  it('skips missing values and repeats, and never returns an empty string', () => {
    expect(thumbSources({ url: photo.url, thumbUrl: null, originalUrl: '' })).toEqual([photo.url])
    expect(uniqueSources([photo.url, photo.url, undefined, '  '])).toEqual([photo.url])
    expect(thumbSources({})).toEqual([])
  })

  it('sends HEIC files through the resizing proxy instead of the raw file', () => {
    const heic = `${R2}/albums/17/photo.HEIC`
    const [first] = fullSources({ url: heic })
    expect(first.startsWith('/api/opt-image?url=')).toBe(true)
  })

  it('adds a cache-busting query only on a retry', () => {
    expect(retryUrl(photo.url, 0)).toBe(photo.url)
    expect(retryUrl(photo.url, 1)).toBe(`${photo.url}?retry=1`)
    expect(retryUrl(`${photo.url}?a=1`, 1)).toBe(`${photo.url}?a=1&retry=1`)
  })

  it('wraps previous and next round the album', () => {
    expect(neighbourIndex(0, 6, -1)).toBe(5)
    expect(neighbourIndex(5, 6, 1)).toBe(0)
    expect(neighbourIndex(2, 6, 1)).toBe(3)
    expect(neighbourIndex(0, 0, 1)).toBe(-1)
  })
})

describe('gallery back navigation', () => {
  it('reads and writes ?album= and ?photo= so the browser Back button works', () => {
    expect(parseGalleryRoute('?album=18&photo=46')).toEqual({ album: 18, photo: 46 })
    expect(parseGalleryRoute('?album=abc')).toEqual({ album: null, photo: null })
    expect(parseGalleryRoute('')).toEqual({ album: null, photo: null })
    expect(galleryHref({ album: null, photo: null })).toBe('/gallery')
    expect(galleryHref({ album: 18, photo: null })).toBe('/gallery?album=18')
    expect(galleryHref({ album: 18, photo: 46 }, 'club')).toBe('/gallery?tag=club&album=18&photo=46')
    expect(galleryHref({ album: null, photo: 46 })).toBe('/gallery')
  })

  it('shows a visible Back to Gallery link at the top, and at the bottom of long albums', () => {
    expect(gallery).toContain('Back to Gallery')
    expect(gallery).toContain('position="top"')
    expect(gallery).toContain('position="bottom"')
    expect(gallery).toContain('albumPhotos.length > 6')
    expect(gallery).toContain('aria-label="Breadcrumb"')
  })

  it('closes the viewer with Back, close, backdrop and Escape, and steps with arrows and swipe', () => {
    expect(gallery).toContain("window.addEventListener('popstate'")
    expect(gallery).toContain('window.history.pushState')
    expect(gallery).toContain('window.history.back()')
    expect(gallery).toContain("e.key === 'Escape'")
    expect(gallery).toContain("e.key === 'ArrowRight'")
    expect(gallery).toContain("e.key === 'ArrowLeft'")
    expect(gallery).toContain('data-testid="viewer-prev"')
    expect(gallery).toContain('data-testid="viewer-next"')
    expect(gallery).toContain('data-testid="viewer-close"')
    expect(gallery).toContain('data-testid="viewer-back"')
    expect(gallery).toContain('role="dialog"')
    expect(gallery).toContain('aria-modal="true"')
  })

  it('retries the album list and photos instead of showing an empty page when a request fails', () => {
    expect(gallery).toContain('for (let i = 0; i < 3; i++)')
    expect(gallery).toContain('We couldn&apos;t load the gallery just now.')
    expect(gallery).toContain('Try again')
  })
})

describe('GalleryImage never leaves a blank box', () => {
  it('is a plain eager <img> with an error fallback, a retry and a stall timer (not lazy next/image fill)', () => {
    expect(image).toContain('onError={advance}')
    expect(image).toContain('STALL_MS')
    expect(image).toContain("loading={eager ? 'eager' : 'lazy'}")
    expect(image).toContain('Photo unavailable. Tap to retry')
    expect(image).not.toContain("from 'next/image'")
  })

  it('does not use next/image or SmartImage anywhere on the gallery page', () => {
    expect(gallery).not.toContain("from 'next/image'")
    expect(gallery).not.toContain('SmartImage')
  })
})

describe('back links on deep pages', () => {
  it('has a back link on the class pages and every member sub-page', () => {
    for (const slug of ['ninjas', 'juniors', 'seniors']) {
      expect(readFileSync(`app/classes/${slug}/page.tsx`, 'utf8')).toContain('<BackLink href="/classes"')
    }
    const area = readFileSync('components/members/MembersArea.tsx', 'utf8')
    expect(area).toContain('href="/members/portal" label="Back to My portal"')
    expect(readFileSync('app/members/portal/page.tsx', 'utf8')).toContain('<MembersArea hideBack>')
  })
})
