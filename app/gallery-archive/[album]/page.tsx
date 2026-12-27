import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ARCHIVE_ALBUMS } from '@/lib/gallery-archive'
import { loadArchiveAlbum } from '@/lib/office-gallery'
import ArchiveAlbumGrid from '@/components/gallery-archive/ArchiveAlbumGrid'

// Albums come from Forza Office (refreshed every minute); new archive albums made there work too.
export const revalidate = 60

export function generateStaticParams() {
  return ARCHIVE_ALBUMS.map((a) => ({ album: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ album: string }> }): Promise<Metadata> {
  const { album } = await params
  const a = await loadArchiveAlbum(album)
  return {
    title: a ? `${a.title} photos` : 'Photo archive',
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  }
}

export default async function ArchiveAlbumPage({ params }: { params: Promise<{ album: string }> }) {
  const { album } = await params
  const a = await loadArchiveAlbum(album)
  if (!a) notFound()
  return (
    <div className="bg-white">
      <section className="pt-16 pb-10 px-4 sm:px-6 lg:px-8 border-b border-black/5">
        <div className="max-w-7xl mx-auto">
          <Link
            href="/gallery-archive"
            className="inline-flex items-center gap-2 rounded-full border border-black/12 bg-white px-4 py-2 text-sm font-medium text-[#111111] hover:border-black/30 hover:text-[#dc2626] transition-colors mb-6"
          >
            <span aria-hidden>←</span> All albums
          </Link>
          <p className="text-sm font-medium text-[#dc2626] uppercase tracking-wider mb-2">{a.section}</p>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#111111] mb-2">{a.title}</h1>
          <p className="text-gray-500">{a.photos.length} photos</p>
        </div>
      </section>
      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {a.photos.length ? (
            <ArchiveAlbumGrid altBase={a.altBase} photos={a.photos} />
          ) : (
            <p className="text-gray-500">No photos in this album yet.</p>
          )}
        </div>
      </section>
    </div>
  )
}
