import { describe, expect, it, vi } from 'vitest'
import { readFileSync } from 'fs'
import { builtInArchive, loadArchive, loadArchiveAlbum, officeArchiveToView, OFFICE_API_BASE } from '@/lib/office-gallery'

const B = 'https://vdnva0bcpz66h8e0.public.blob.vercel-storage.com/gallery-archive'
const office = {
  imported: true,
  albums: [
    { id: 20, slug: 'upminster', name: 'Upminster Dojo (2013 – present day)', groupLabel: 'Club gallery', photoCount: 2,
      photos: [{ id: 1, url: `${B}/upminster/004-f.webp`, thumbUrl: `${B}/upminster/004-t.webp` }, { id: 2, url: `${B}/upminster/005-f.webp`, thumbUrl: null }] },
    { id: 33, slug: 'leigh-dojo', name: 'Leigh Dojo', groupLabel: null, photos: [] },
    { id: 34, slug: '../bad', name: 'Bad', photos: [] },
  ],
}
const res = (body: unknown, status = 200) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } }))

describe('Photo archive reads Forza Office data', () => {
  it('maps Forza Office albums (order, moved photos, new albums) with generic alt text and no captions', () => {
    const v = officeArchiveToView(office)!
    expect(v.source).toBe('office')
    expect(v.albums.map((a) => a.slug)).toEqual(['upminster', 'leigh-dojo'])
    expect(v.albums[0].photos).toEqual([
      { thumb: `${B}/upminster/004-t.webp`, full: `${B}/upminster/004-f.webp` },
      { thumb: `${B}/upminster/005-f.webp`, full: `${B}/upminster/005-f.webp` },
    ])
    expect(v.albums[0].altBase).toBe('Forza Karate Upminster training photo')
    expect(v.albums[1]).toMatchObject({ section: 'Photo archive', altBase: 'Forza Karate club photo', photos: [] })
  })
  it('uses the built-in list when Forza Office is down, errors, or has not had the archive added yet', async () => {
    const builtIn = builtInArchive()
    expect(builtIn.albums.reduce((n, a) => n + a.photos.length, 0)).toBe(710)
    expect(await loadArchive((() => Promise.reject(new Error('down'))) as typeof fetch)).toEqual(builtIn)
    expect(await loadArchive((() => res({ error: 'x' }, 500)) as typeof fetch)).toEqual(builtIn)
    expect(await loadArchive((() => res({ imported: false, albums: [] })) as typeof fetch)).toEqual(builtIn)
    expect(await loadArchive((() => res([])) as typeof fetch)).toEqual(builtIn)
  })
  it('an empty but imported archive stays empty (albums moved out are not brought back)', async () => {
    expect((await loadArchive((() => res({ imported: true, albums: [] })) as typeof fetch)).albums).toEqual([])
  })
  it('asks the Forza Office public archive endpoint, cached for a minute', async () => {
    const f = vi.fn(() => res(office))
    const a = await loadArchiveAlbum('leigh-dojo', f as unknown as typeof fetch)
    expect(a?.title).toBe('Leigh Dojo')
    const calls = f.mock.calls as unknown as [string, { next?: { revalidate?: number } }][]
    expect(calls[0][0]).toBe(`${OFFICE_API_BASE}/api/public/gallery-archive`)
    expect(calls[0][1].next?.revalidate).toBe(60)
  })
  it('archive pages refresh from Forza Office and stay noindex; /gallery uses the same Forza Office API', () => {
    expect(readFileSync('app/gallery-archive/page.tsx', 'utf8')).toMatch(/revalidate = 60/)
    const album = readFileSync('app/gallery-archive/[album]/page.tsx', 'utf8')
    expect(album).toMatch(/revalidate = 60/)
    expect(album).toMatch(/index: false, follow: false/)
    expect(album).not.toMatch(/dynamicParams = false/)
    expect(readFileSync('app/gallery/page.tsx', 'utf8')).toMatch(/API_BASE = OFFICE_API_BASE/)
    expect(readFileSync('lib/office-gallery.ts', 'utf8')).not.toMatch(/club honbu|vercel\.app|\.caption/i)
  })
})
