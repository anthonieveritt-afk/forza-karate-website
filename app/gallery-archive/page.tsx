import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { loadArchive } from '@/lib/office-gallery'

// Albums and photos come from Forza Office (Gallery > Photo archive), refreshed every minute.
export const revalidate = 60

export default async function GalleryArchivePage() {
  const { albums } = await loadArchive()
  return (
    <div className="bg-white">
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-black/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-0.5 bg-[#dc2626]" />
            <span className="text-sm font-medium text-[#dc2626] uppercase tracking-wider">Photo archive</span>
          </div>
          <h1 className="text-5xl font-bold text-[#111111] mb-4">Photos from the club</h1>
          <p className="text-xl text-gray-500 max-w-2xl">
            Training, club championships, guest instructors and black belts from over the years.
          </p>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {albums.map((album) => (
            <Link key={album.slug} href={`/gallery-archive/${album.slug}`} className="group block" data-testid="archive-album-card">
              <Card className="h-full group-hover:border-black/15 transition-all">
                <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
                  {album.photos[0] && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={album.photos[0].thumb}
                      alt={`${album.altBase} 1`}
                      loading="lazy"
                      decoding="async"
                      width={400}
                      height={300}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">{album.section}</p>
                  <h2 className="text-lg font-bold text-[#111111] mb-1">{album.title}</h2>
                  <p className="text-sm text-gray-500 mb-3">{album.photos.length} photos</p>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#111111] group-hover:text-[#dc2626] transition-colors">
                    View album <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
