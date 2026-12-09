'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import GalleryImage from '@/components/gallery/GalleryImage'
import {
  coverSources,
  fullSources,
  galleryHref,
  neighbourIndex,
  parseGalleryRoute,
  thumbSources,
  type GalleryRoute,
} from '@/lib/gallery-images'
import { OFFICE_API_BASE } from '@/lib/office-gallery'

interface Album {
  id: number
  name: string
  category: string
  description: string | null
  coverPhotoUrl: string | null
  coverThumbUrl?: string | null
  photoCount: number
  active: boolean
  createdAt: string
}

interface Photo {
  id: number
  albumId: number
  filename: string
  url: string
  thumbUrl?: string | null
  originalUrl?: string | null
  caption: string | null
}

// Forza Office public API (current gallery albums only; Photo archive albums are on /gallery-archive).
const API_BASE = OFFICE_API_BASE

const CATEGORY_LABELS: Record<string, string> = {
  club:        'Club',
  competition: 'Competition',
  grading:     'Grading',
  course:      'Course',
  event:       'Event',
  other:       'Other',
}

const CATEGORY_COLOURS: Record<string, string> = {
  club:        'bg-blue-100 text-blue-700',
  competition: 'bg-red-100 text-red-700',
  grading:     'bg-amber-100 text-amber-700',
  course:      'bg-indigo-100 text-indigo-700',
  event:       'bg-purple-100 text-purple-700',
  other:       'bg-gray-100 text-gray-600',
}

/** Photos beyond this many in one album wait until they scroll near the screen. */
const EAGER_COUNT = 24

/** GET JSON, retrying twice so one dropped request never leaves the page empty. */
async function getJson<T>(url: string): Promise<T> {
  let last: unknown
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return (await res.json()) as T
    } catch (err) {
      last = err
      await new Promise((r) => setTimeout(r, 400 * (i + 1)))
    }
  }
  throw last
}

function BackToGallery({ onClick, position }: { onClick: (e: React.MouseEvent) => void; position: 'top' | 'bottom' }) {
  return (
    <Link
      href="/gallery"
      onClick={onClick}
      data-testid={`back-to-gallery-${position}`}
      className="inline-flex items-center gap-2 rounded-full border border-black/12 bg-white px-4 py-2 text-sm font-medium text-[#111111] hover:border-black/30 hover:text-[#dc2626] transition-colors"
    >
      <span aria-hidden>←</span> Back to Gallery
    </Link>
  )
}

export default function GalleryPage() {
  const [albums, setAlbums] = useState<Album[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [activeCategory, setActiveCategory] = useState('All')
  const [route, setRoute] = useState<GalleryRoute>({ album: null, photo: null })
  const [albumPhotos, setAlbumPhotos] = useState<Photo[]>([])
  const [photosLoading, setPhotosLoading] = useState(false)
  const [photosError, setPhotosError] = useState(false)
  const photoCache = useRef(new Map<number, Photo[]>())
  const scrollBeforeAlbum = useRef(0)
  /** True when the viewer was opened by a click here (so Back/close can use history). */
  const viewerPushed = useRef(false)
  const touchStartX = useRef<number | null>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  const album = route.album ? albums.find((a) => a.id === route.album) ?? null : null
  const viewerIndex = route.photo ? albumPhotos.findIndex((p) => p.id === route.photo) : -1
  const viewerPhoto = viewerIndex >= 0 ? albumPhotos[viewerIndex] : null

  const loadAlbums = useCallback(() => {
    setLoading(true)
    setLoadError(false)
    getJson<Album[]>(`${API_BASE}/api/public/gallery`)
      .then((data) => {
        const list = Array.isArray(data) ? data : []
        setAlbums(list)
        // Deep link: /gallery?tag=grading filters by category.
        const tag = new URLSearchParams(window.location.search).get('tag')?.toLowerCase().replace(/s$/, '')
        if (tag && list.some((a) => a.category === tag)) setActiveCategory(tag)
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false))
  }, [])

  const loadPhotos = useCallback((albumId: number) => {
    const cached = photoCache.current.get(albumId)
    if (cached) {
      setAlbumPhotos(cached)
      setPhotosLoading(false)
      setPhotosError(false)
      return
    }
    setAlbumPhotos([])
    setPhotosLoading(true)
    setPhotosError(false)
    getJson<{ photos?: Photo[] }>(`${API_BASE}/api/public/gallery/${albumId}`)
      .then((data) => {
        const photos = data.photos ?? []
        photoCache.current.set(albumId, photos)
        setAlbumPhotos(photos)
      })
      .catch(() => setPhotosError(true))
      .finally(() => setPhotosLoading(false))
  }, [])

  // First load, and browser Back/Forward: the address bar is the source of truth.
  useEffect(() => {
    setRoute(parseGalleryRoute(window.location.search))
    loadAlbums()
    const onPop = () => setRoute(parseGalleryRoute(window.location.search))
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [loadAlbums])

  useEffect(() => {
    if (route.album) loadPhotos(route.album)
    else setAlbumPhotos([])
  }, [route.album, loadPhotos])

  function currentTag(): string | null {
    return new URLSearchParams(window.location.search).get('tag')
  }

  function go(next: GalleryRoute, mode: 'push' | 'replace') {
    const href = galleryHref(next, currentTag())
    if (mode === 'push') window.history.pushState(null, '', href)
    else window.history.replaceState(null, '', href)
    setRoute(next)
  }

  function openAlbum(a: Album) {
    scrollBeforeAlbum.current = window.scrollY
    go({ album: a.id, photo: null }, 'push')
    window.scrollTo(0, 0)
  }

  function backToGallery(e: React.MouseEvent) {
    e.preventDefault()
    go({ album: null, photo: null }, 'push')
    requestAnimationFrame(() => window.scrollTo(0, scrollBeforeAlbum.current))
  }

  function openViewer(photo: Photo) {
    viewerPushed.current = true
    go({ album: route.album, photo: photo.id }, 'push')
  }

  const closeViewer = useCallback(() => {
    if (viewerPushed.current) {
      viewerPushed.current = false
      window.history.back() // the Back button and the close button do the same thing
    } else {
      go({ album: route.album, photo: null }, 'replace')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.album])

  const stepViewer = useCallback(
    (direction: 1 | -1) => {
      if (viewerIndex < 0 || albumPhotos.length < 2) return
      const next = albumPhotos[neighbourIndex(viewerIndex, albumPhotos.length, direction)]
      go({ album: route.album, photo: next.id }, 'replace')
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [viewerIndex, albumPhotos, route.album],
  )

  // Viewer: keyboard, page-scroll lock, focus, and warming the neighbouring photos.
  useEffect(() => {
    if (!viewerPhoto) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeViewer()
      else if (e.key === 'ArrowRight') stepViewer(1)
      else if (e.key === 'ArrowLeft') stepViewer(-1)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButton.current?.focus()
    for (const d of [1, -1] as const) {
      const n = albumPhotos[neighbourIndex(viewerIndex, albumPhotos.length, d)]
      if (n && n.id !== viewerPhoto.id) {
        const src = fullSources(n)[0]
        if (src) new window.Image().src = src
      }
    }
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [viewerPhoto, viewerIndex, albumPhotos, closeViewer, stepViewer])

  const categories = ['All', ...Array.from(new Set(albums.map((a) => a.category)))]
  const filtered =
    activeCategory === 'All' ? albums : albums.filter((a) => a.category === activeCategory)

  const inAlbum = route.album !== null

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-black/5">
        <div className="max-w-7xl mx-auto">
          {inAlbum ? (
            <>
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 mb-6 text-sm">
                <Link href="/gallery" onClick={backToGallery} className="text-gray-400 hover:text-[#111111] transition-colors">Gallery</Link>
                <span className="text-gray-300" aria-hidden>/</span>
                <span className="text-[#111111]">{album?.name ?? 'Album'}</span>
              </nav>
              <div className="mb-6">
                <BackToGallery onClick={backToGallery} position="top" />
              </div>
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-4xl sm:text-5xl font-bold text-[#111111]">{album?.name ?? 'Album'}</h1>
                {album && (
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_COLOURS[album.category] ?? 'bg-gray-100 text-gray-600'}`}>
                    {CATEGORY_LABELS[album.category] ?? album.category}
                  </span>
                )}
              </div>
              {album?.description && <p className="text-xl text-gray-500 max-w-2xl">{album.description}</p>}
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-0.5 bg-[#dc2626]" />
                <span className="text-sm font-medium text-[#dc2626] uppercase tracking-wider">Gallery</span>
              </div>
              <h1 className="text-5xl font-bold text-[#111111] mb-4">Gallery</h1>
              <p className="text-xl text-gray-500 max-w-2xl">
                Moments from the mat — competitions, gradings, and everything in between.
              </p>
              <Link
                href="/gallery-archive"
                className="mt-5 inline-flex items-center gap-2 rounded-full border border-black/12 bg-white px-4 py-2 text-sm font-medium text-[#111111] hover:border-black/30 hover:text-[#dc2626] transition-colors"
              >
                Photo archive <span aria-hidden>→</span>
              </Link>
            </>
          )}
        </div>
      </section>

      {!inAlbum && (
        <>
          {/* Category filter */}
          <section className="py-8 px-4 sm:px-6 lg:px-8 border-b border-black/5">
            <div className="max-w-7xl mx-auto">
              <div className="flex gap-2 flex-wrap">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setActiveCategory(cat)
                      const u = new URL(window.location.href)
                      if (cat === 'All') u.searchParams.delete('tag'); else u.searchParams.set('tag', cat)
                      window.history.replaceState(null, '', u)
                    }}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                      activeCategory === cat
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-gray-600 border-black/12 hover:border-black/25'
                    }`}
                  >
                    {cat === 'All' ? 'All' : (CATEGORY_LABELS[cat] ?? cat)}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Albums grid */}
          <section className="py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              {loading ? (
                <div className="text-center py-24">
                  <p className="text-gray-400 text-sm">Loading gallery…</p>
                </div>
              ) : loadError ? (
                <div className="text-center py-24">
                  <p className="text-gray-500 text-sm mb-4">We couldn&apos;t load the gallery just now.</p>
                  <button onClick={loadAlbums} className="rounded-full bg-[#111111] px-5 py-2 text-sm font-medium text-white hover:bg-gray-800">
                    Try again
                  </button>
                </div>
              ) : filtered.length === 0 ? (
                <div className="text-center py-24">
                  <p className="text-gray-400 text-sm">No albums in this category yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filtered.map((a, i) => (
                    <button
                      key={a.id}
                      data-testid="album-card"
                      onClick={() => openAlbum(a)}
                      className="group text-left rounded-2xl overflow-hidden border border-black/5 hover:border-black/15 transition-all hover:shadow-md bg-white"
                    >
                      {/* Cover photo */}
                      <div className="relative aspect-video bg-gray-100 overflow-hidden">
                        {a.coverPhotoUrl || a.coverThumbUrl ? (
                          <GalleryImage
                            testId="album-cover"
                            sources={coverSources(a)}
                            alt={a.name}
                            eager={i < 12}
                            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <svg className="w-12 h-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-semibold text-[#111111] text-sm leading-tight">{a.name}</h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${CATEGORY_COLOURS[a.category] ?? 'bg-gray-100 text-gray-600'}`}>
                            {CATEGORY_LABELS[a.category] ?? a.category}
                          </span>
                        </div>
                        {a.description && (
                          <p className="text-xs text-gray-500 mb-2 line-clamp-2">{a.description}</p>
                        )}
                        <p className="text-xs text-gray-400">{a.photoCount} photo{a.photoCount !== 1 ? 's' : ''}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {inAlbum && (
        <section className="py-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            {loading || photosLoading ? (
              <div className="text-center py-16">
                <p className="text-gray-400 text-sm">Loading photos…</p>
              </div>
            ) : loadError || photosError ? (
              <div className="text-center py-16">
                <p className="text-gray-500 text-sm mb-4">We couldn&apos;t load these photos just now.</p>
                <button
                  onClick={() => (loadError ? loadAlbums() : route.album && loadPhotos(route.album))}
                  className="rounded-full bg-[#111111] px-5 py-2 text-sm font-medium text-white hover:bg-gray-800"
                >
                  Try again
                </button>
              </div>
            ) : !album ? (
              <div className="text-center py-16">
                <p className="text-gray-500 text-sm">We couldn&apos;t find that album.</p>
              </div>
            ) : albumPhotos.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-gray-400 text-sm">No photos in this album yet.</p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {albumPhotos.map((photo, i) => (
                    <button
                      key={photo.id}
                      type="button"
                      data-testid="photo-tile"
                      aria-label={`Open photo ${i + 1} of ${albumPhotos.length}${photo.caption ? `: ${photo.caption}` : ''}`}
                      onClick={() => openViewer(photo)}
                      className={`relative overflow-hidden rounded-xl cursor-pointer group bg-gray-100 ${
                        i === 0 ? 'col-span-2 row-span-2' : ''
                      }`}
                      style={{ aspectRatio: i === 0 ? '4/3' : '1/1' }}
                    >
                      <GalleryImage
                        testId="photo-thumb"
                        sources={thumbSources(photo)}
                        alt={photo.caption ?? photo.filename}
                        eager={i < EAGER_COUNT}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors pointer-events-none" />
                      {photo.caption && (
                        <div className="absolute bottom-0 left-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                          <p className="text-white text-xs font-medium drop-shadow">{photo.caption}</p>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                {albumPhotos.length > 6 && (
                  <div className="mt-10">
                    <BackToGallery onClick={backToGallery} position="bottom" />
                  </div>
                )}
              </>
            )}
          </div>
        </section>
      )}

      {/* Full-size viewer */}
      {inAlbum && viewerPhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Photo ${viewerIndex + 1} of ${albumPhotos.length}`}
          data-testid="gallery-viewer"
          className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center"
          onClick={closeViewer}
          onTouchStart={(e) => { touchStartX.current = e.touches[0]?.clientX ?? null }}
          onTouchEnd={(e) => {
            const start = touchStartX.current
            touchStartX.current = null
            if (start === null) return
            const dx = (e.changedTouches[0]?.clientX ?? start) - start
            if (Math.abs(dx) > 50) stepViewer(dx < 0 ? 1 : -1)
          }}
        >
          <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-3 sm:p-4 text-white">
            <button
              type="button"
              data-testid="viewer-back"
              onClick={(e) => { e.stopPropagation(); closeViewer() }}
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-sm font-medium hover:bg-white/25"
            >
              <span aria-hidden>←</span> Back to album
            </button>
            <span className="text-sm text-white/80" data-testid="viewer-count">
              {viewerIndex + 1} / {albumPhotos.length}
            </span>
            <button
              ref={closeButton}
              type="button"
              data-testid="viewer-close"
              aria-label="Close photo"
              onClick={(e) => { e.stopPropagation(); closeViewer() }}
              className="h-10 w-10 rounded-full bg-white/15 text-2xl leading-none hover:bg-white/25"
            >
              ×
            </button>
          </div>

          {albumPhotos.length > 1 && (
            <>
              <button
                type="button"
                data-testid="viewer-prev"
                aria-label="Previous photo"
                onClick={(e) => { e.stopPropagation(); stepViewer(-1) }}
                className="absolute left-2 sm:left-4 top-1/2 z-10 -translate-y-1/2 h-12 w-12 rounded-full bg-white/15 text-3xl leading-none text-white hover:bg-white/25"
              >
                ‹
              </button>
              <button
                type="button"
                data-testid="viewer-next"
                aria-label="Next photo"
                onClick={(e) => { e.stopPropagation(); stepViewer(1) }}
                className="absolute right-2 sm:right-4 top-1/2 z-10 -translate-y-1/2 h-12 w-12 rounded-full bg-white/15 text-3xl leading-none text-white hover:bg-white/25"
              >
                ›
              </button>
            </>
          )}

          {/* The small thumbnail (already loaded) sits behind the full photo so the viewer is never empty. */}
          <div className="relative w-full h-full max-w-5xl max-h-[90vh] mx-auto mt-6" onClick={(e) => e.stopPropagation()}>
            <GalleryImage
              key={`under-${viewerPhoto.id}`}
              sources={thumbSources(viewerPhoto)}
              alt=""
              className="absolute inset-0 w-full h-full object-contain"
            />
            <GalleryImage
              key={viewerPhoto.id}
              testId="viewer-img"
              sources={fullSources(viewerPhoto)}
              alt={viewerPhoto.caption ?? viewerPhoto.filename}
              className="absolute inset-0 w-full h-full object-contain"
            />
          </div>
          {viewerPhoto.caption && (
            <p className="absolute bottom-6 left-0 right-0 px-4 text-center text-white text-sm drop-shadow pointer-events-none">
              {viewerPhoto.caption}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
