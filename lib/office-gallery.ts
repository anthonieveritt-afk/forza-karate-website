// Photo archive data for /gallery-archive, read from Forza Office (Gallery > Photo archive albums).
// Falls back to the built-in list in lib/gallery-archive.ts when Forza Office can't be reached or the
// archive hasn't been added to Forza Office yet, so the page never goes blank.
// No captions or names: alt text stays generic (most archive photos show children).
import { ARCHIVE_ALBUMS, albumPhotoFiles, fullUrl, thumbUrl, type ArchiveAlbum } from '@/lib/gallery-archive'

export const OFFICE_API_BASE = (process.env.NEXT_PUBLIC_OFFICE_API_BASE || 'https://forza-club-honbu-production.up.railway.app').replace(/\/+$/, '')

export type ArchivePhotoView = { thumb: string; full: string }
export type ArchiveAlbumView = {
  slug: string
  title: string
  section: string
  altBase: string
  photos: ArchivePhotoView[]
}
export type ArchiveData = { source: 'office' | 'built-in'; albums: ArchiveAlbumView[] }

type OfficeArchive = {
  imported?: boolean
  albums?: Array<{
    slug?: string | null
    name?: string | null
    groupLabel?: string | null
    photos?: Array<{ url?: string | null; thumbUrl?: string | null }>
  }>
}

const GENERIC_ALT = 'Forza Karate club photo'

function builtInView(a: ArchiveAlbum): ArchiveAlbumView {
  return {
    slug: a.slug,
    title: a.title,
    section: a.section,
    altBase: a.altBase,
    photos: albumPhotoFiles(a).map((n) => ({ thumb: thumbUrl(a.slug, n), full: fullUrl(a.slug, n) })),
  }
}

export function builtInArchive(): ArchiveData {
  return { source: 'built-in', albums: ARCHIVE_ALBUMS.map(builtInView) }
}

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,80}$/

/** Forza Office JSON -> what the archive pages render. Returns null when it isn't usable (then the built-in list is used). */
export function officeArchiveToView(data: unknown): ArchiveData | null {
  const d = data as OfficeArchive | null
  if (!d || d.imported !== true || !Array.isArray(d.albums)) return null
  const albums: ArchiveAlbumView[] = []
  for (const a of d.albums) {
    const slug = String(a?.slug ?? '')
    if (!SLUG_RE.test(slug) || !a?.name) continue
    const known = ARCHIVE_ALBUMS.find((k) => k.slug === slug)
    const photos = (Array.isArray(a.photos) ? a.photos : [])
      .map((p) => {
        const full = typeof p?.url === 'string' && p.url.startsWith('https://') ? p.url : null
        const thumb = typeof p?.thumbUrl === 'string' && p.thumbUrl.startsWith('https://') ? p.thumbUrl : full
        return full && thumb ? { thumb, full } : null
      })
      .filter((p): p is ArchivePhotoView => !!p)
    albums.push({
      slug,
      title: String(a.name),
      section: (a.groupLabel && String(a.groupLabel)) || 'Photo archive',
      altBase: known?.altBase ?? GENERIC_ALT,
      photos,
    })
  }
  return { source: 'office', albums }
}

/** Cached for a minute (ISR), so changes made in Forza Office show on the site within about a minute. */
export async function loadArchive(fetcher: typeof fetch = fetch): Promise<ArchiveData> {
  try {
    const res = await fetcher(`${OFFICE_API_BASE}/api/public/gallery-archive`, {
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(6000),
    } as RequestInit)
    if (!res.ok) return builtInArchive()
    return officeArchiveToView(await res.json()) ?? builtInArchive()
  } catch {
    return builtInArchive()
  }
}

export async function loadArchiveAlbum(slug: string, fetcher: typeof fetch = fetch): Promise<ArchiveAlbumView | undefined> {
  return (await loadArchive(fetcher)).albums.find((a) => a.slug === slug)
}
