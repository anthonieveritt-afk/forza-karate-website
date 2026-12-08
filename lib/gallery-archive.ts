// Old-site gallery archive (PREVIEW ONLY: noindex, not in sitemap, not linked from the nav).
// Photos are web-sized WebP copies stored in Vercel Blob (public store), never the original uploads:
//   thumbnail: max 400px long edge, lightbox: max 1600px long edge.
// Alt text is generic on purpose: no names (most photos show children, parental consent not confirmed).
export const GALLERY_ARCHIVE_BASE = 'https://vdnva0bcpz66h8e0.public.blob.vercel-storage.com/gallery-archive'

export type ArchiveAlbum = {
  slug: string
  title: string
  section: string
  altBase: string
  /** Stored (Blob) file numbers in this album, 1..count. */
  count: number
  /**
   * Stored file numbers not shown on the site. The Blob files are left in place.
   * 036 is the same photo as Rayleigh Scout Hall 101: the photo shows a "3rd Rayle[igh]"
   * scout group banner and a "scouts" noticeboard, so it stays in Rayleigh Scout Hall only.
   */
  skip?: readonly number[]
}

/** Same order as the old site's /gallery/ page. */
export const ARCHIVE_ALBUMS: ArchiveAlbum[] = [
  { slug: 'upminster', title: 'Upminster Dojo (2013 – present day)', section: 'Club gallery', altBase: 'Forza Karate Upminster training photo', count: 144 },
  { slug: 'rayleigh-primary-school', title: 'Rayleigh Primary School (2013 – present day)', section: 'Club gallery', altBase: 'Forza Karate Rayleigh Primary School training photo', count: 76, skip: [36] },
  { slug: 'rayleigh-scout-hall', title: 'Rayleigh Scout Hall (2012 – 2019)', section: 'Club gallery', altBase: 'Forza Karate Rayleigh Scout Hall training photo', count: 221 },
  { slug: 'shoeburyness', title: 'Shoeburyness', section: 'Club gallery', altBase: 'Forza Karate Shoeburyness training photo', count: 7 },
  { slug: 'basildon', title: 'Basildon (2021 – 2023)', section: 'Club gallery', altBase: 'Forza Karate Basildon training photo', count: 3 },
  { slug: '2016-club-championships', title: '2016 Forza Club Championships', section: 'Club championships', altBase: 'Forza Karate 2016 club championships photo', count: 61 },
  { slug: '2015-club-championships', title: '2015 Club Championships (Rayleigh RPS)', section: 'Club championships', altBase: 'Forza Karate 2015 club championships photo', count: 36 },
  { slug: 'preparation-training-2021', title: 'Preparation Training 2021', section: 'Preparation training', altBase: 'Forza Karate preparation training photo', count: 30 },
  { slug: 'super-champs', title: 'Super Champs Preparation Training (ages 4–8), 2021', section: 'Preparation training', altBase: 'Forza Karate Super Champs training photo', count: 17 },
  { slug: 'niamh-junner-kumite-class', title: '2022 Niamh Junner Kumite Class', section: 'Guest instructors', altBase: 'Forza Karate guest instructor kumite class photo', count: 38 },
  { slug: 'jordan-thomas-kumite-class', title: '2021 Jordan Thomas Kumite Class', section: 'Guest instructors', altBase: 'Forza Karate guest instructor kumite class photo', count: 72 },
  { slug: 'black-belts', title: 'Black Belts', section: 'Black belts', altBase: 'Forza Karate black belt photo', count: 6 },
]

export function archiveAlbum(slug: string): ArchiveAlbum | undefined {
  return ARCHIVE_ALBUMS.find((a) => a.slug === slug)
}

const pad = (n: number) => String(n).padStart(3, '0')
export const thumbUrl = (slug: string, n: number) => `${GALLERY_ARCHIVE_BASE}/${slug}/${pad(n)}-t.webp`
export const fullUrl = (slug: string, n: number) => `${GALLERY_ARCHIVE_BASE}/${slug}/${pad(n)}-f.webp`
export const photoAlt = (album: ArchiveAlbum, n: number) => `${album.altBase} ${n}`

/** Stored file numbers shown on the site, in album order. */
export function albumPhotoFiles(album: ArchiveAlbum): number[] {
  const skip = new Set(album.skip ?? [])
  return Array.from({ length: album.count }, (_, i) => i + 1).filter((n) => !skip.has(n))
}
export const albumPhotoCount = (album: ArchiveAlbum) => albumPhotoFiles(album).length
