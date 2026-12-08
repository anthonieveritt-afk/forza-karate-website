import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'fs'
import { join } from 'path'
import sitemap from '@/app/sitemap'
import { ARCHIVE_ALBUMS, GALLERY_ARCHIVE_BASE, albumPhotoCount, albumPhotoFiles, fullUrl, photoAlt, thumbUrl } from '@/lib/gallery-archive'

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? files(p) : [p]
  })
}
const sources = [...files('app/gallery-archive'), ...files('components/gallery-archive'), 'lib/gallery-archive.ts']
const text = sources.map((f) => readFileSync(f, 'utf8')).join('\n')

describe('photo archive (preview only)', () => {
  it('lists the 12 old-site albums in order with deduped counts', () => {
    expect(ARCHIVE_ALBUMS.map(albumPhotoCount)).toEqual([144, 75, 221, 7, 3, 61, 36, 30, 17, 38, 72, 6])
    expect(ARCHIVE_ALBUMS.reduce((n, a) => n + albumPhotoCount(a), 0)).toBe(710)
  })
  it('is noindex,nofollow in the layout and the response headers', () => {
    const layout = readFileSync('app/gallery-archive/layout.tsx', 'utf8')
    expect(layout).toMatch(/index: false/)
    expect(layout).toMatch(/follow: false/)
    expect(readFileSync('next.config.ts', 'utf8')).toMatch(/\/gallery-archive\/:path\*[^\n]+noindex, nofollow/)
  })
  it('is not in the sitemap (linked from the menus and the Gallery page)', async () => {
    expect((await sitemap()).some((e) => e.url.includes('gallery-archive'))).toBe(false)
    expect(readFileSync('lib/site-nav.ts', 'utf8').match(/gallery-archive/g)).toHaveLength(2)
    expect(readFileSync('app/gallery/page.tsx', 'utf8')).toContain('href="/gallery-archive"')
  })
  it('uses generic alt text with no names and serves only optimised copies', () => {
    for (const a of ARCHIVE_ALBUMS) expect(photoAlt(a, 12)).toMatch(/^Forza Karate [A-Za-z0-9 ]+ photo 12$|^Forza Karate [A-Za-z0-9 ]+ 12$/)
    expect(thumbUrl('upminster', 7)).toBe(`${GALLERY_ARCHIVE_BASE}/upminster/007-t.webp`)
    expect(fullUrl('upminster', 7)).toBe(`${GALLERY_ARCHIVE_BASE}/upminster/007-f.webp`)
    expect(text).not.toMatch(/\.(jpe?g|png)\b/i)
  })
  it('leaves out the removed items and uses no banned wording', () => {
    expect(text).not.toMatch(/IMG_5772/i)
    expect(text).not.toMatch(/christmas-presentation/i)
    expect(text).not.toMatch(/club honbu|free trial/i)
  })
})

describe('photo archive: Rayleigh albums stay separate', () => {
  it('hides the shared scout photo from Rayleigh Primary School only, without deleting files', () => {
    const rps = ARCHIVE_ALBUMS.find((a) => a.slug === 'rayleigh-primary-school')!
    const scout = ARCHIVE_ALBUMS.find((a) => a.slug === 'rayleigh-scout-hall')!
    expect(rps.skip).toEqual([36])
    expect(albumPhotoFiles(rps)).not.toContain(36)
    expect(albumPhotoCount(rps)).toBe(75)
    expect(albumPhotoCount(scout)).toBe(221)
    expect(albumPhotoFiles(scout)).toHaveLength(221)
  })
})
