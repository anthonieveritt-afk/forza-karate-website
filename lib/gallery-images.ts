import { heicProxySrc, isHeicUrl } from '@/lib/opt-image'

/**
 * Pure helpers for the public gallery. Each photo has up to three files in Forza Office storage:
 * an 800px thumbnail, a 1600px copy and the untouched original. If one fails to load the next
 * one is tried, so a single bad or throttled request can never leave a blank tile.
 */

export type GalleryPhotoLike = {
  url?: string | null
  thumbUrl?: string | null
  originalUrl?: string | null
}

export type GalleryAlbumLike = {
  coverPhotoUrl?: string | null
  coverThumbUrl?: string | null
}

/** HEIC cannot be shown by browsers directly, so it goes through the resizing proxy. */
export function displayUrl(src: string, width = 1600): string {
  return isHeicUrl(src) ? heicProxySrc(src, width) : src
}

/** Keep order, drop empty values and repeats. */
export function uniqueSources(list: Array<string | null | undefined>, width = 1600): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of list) {
    if (typeof raw !== 'string' || !raw.trim()) continue
    const url = displayUrl(raw.trim(), width)
    if (seen.has(url)) continue
    seen.add(url)
    out.push(url)
  }
  return out
}

/** Grid tile: thumbnail, then the full copy, then the original. */
export function thumbSources(photo: GalleryPhotoLike): string[] {
  return uniqueSources([photo.thumbUrl, photo.url, photo.originalUrl], 800)
}

/** Viewer: the full copy, then the original, then the thumbnail as a last resort. */
export function fullSources(photo: GalleryPhotoLike): string[] {
  return uniqueSources([photo.url, photo.originalUrl, photo.thumbUrl], 1600)
}

/** Album cover: thumbnail, then the full cover. */
export function coverSources(album: GalleryAlbumLike): string[] {
  return uniqueSources([album.coverThumbUrl, album.coverPhotoUrl], 800)
}

/** Same file with a cache-busting query, used for the one automatic retry per source. */
export function retryUrl(src: string, attempt: number): string {
  if (attempt <= 0) return src
  return `${src}${src.includes('?') ? '&' : '?'}retry=${attempt}`
}

/** Previous/next photo index, wrapping round at both ends. */
export function neighbourIndex(index: number, length: number, direction: 1 | -1): number {
  if (length <= 0) return -1
  return (index + direction + length) % length
}

export type GalleryRoute = { album: number | null; photo: number | null }

/** ?album=ID&photo=ID from a query string. Anything else is ignored. */
export function parseGalleryRoute(search: string): GalleryRoute {
  const qs = new URLSearchParams(search)
  const album = Number(qs.get('album'))
  const photo = Number(qs.get('photo'))
  return {
    album: Number.isInteger(album) && album > 0 ? album : null,
    photo: Number.isInteger(photo) && photo > 0 ? photo : null,
  }
}

/** Build the /gallery URL for a route, keeping any category filter (tag). */
export function galleryHref(route: GalleryRoute, tag?: string | null): string {
  const qs = new URLSearchParams()
  if (tag) qs.set('tag', tag)
  if (route.album) qs.set('album', String(route.album))
  if (route.album && route.photo) qs.set('photo', String(route.photo))
  const s = qs.toString()
  return s ? `/gallery?${s}` : '/gallery'
}
