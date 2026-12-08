import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { albumPhotoFiles, albumPhotoCount, ARCHIVE_ALBUMS, archiveAlbum } from '@/lib/gallery-archive'
import ArchiveAlbumGrid from '@/components/gallery-archive/ArchiveAlbumGrid'

export const dynamicParams = false

export function generateStaticParams() {
  return ARCHIVE_ALBUMS.map((a) => ({ album: a.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ album: string }> }): Promise<Metadata> {
  const { album } = await params
  const a = archiveAlbum(album)
  return {
    title: a ? `${a.title} photos` : 'Photo archive',
    robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  }
}

export default async function ArchiveAlbumPage({ params }: { params: Promise<{ album: string }> }) {
  const { album } = await params
  const a = archiveAlbum(album)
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
          <p className="text-gray-500">{albumPhotoCount(a)} photos</p>
        </div>
      </section>
      <section className="py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <ArchiveAlbumGrid slug={a.slug} altBase={a.altBase} files={albumPhotoFiles(a)} />
        </div>
      </section>
    </div>
  )
}
