import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  categoriesFromPosts,
  formatDate,
  cardThumbnail,
  parseDojoFilter,
  isGradingNewsCategoryParam,
  gradingNewsForDojo,
  DOJO_FILTER_LABELS,
} from '@/lib/news'
import { groupNewsCategories, newsCategoryHref, newsListHref } from '@/lib/news-category-groups'
import { getAllPosts } from '@/lib/honbu-news'
import NewsCardImage from '@/components/news/NewsCardImage'
import NewsCategoryNav from '@/components/news/NewsCategoryNav'

export const revalidate = 300

type NewsSearchParams = { category?: string; dojo?: string; page?: string }

const PER_PAGE = 12

export async function generateMetadata({ searchParams }: { searchParams: Promise<NewsSearchParams> }): Promise<Metadata> {
  const sp = await searchParams
  const dojo = parseDojoFilter(sp.dojo)
  if (dojo && isGradingNewsCategoryParam(sp.category)) {
    const label = DOJO_FILTER_LABELS[dojo]
    return {
      title: `${label} grading news`,
      description: `Grading news for the ${label} dojo at Forza Karate Club.`,
      alternates: { canonical: newsListHref({ category: 'grading', dojo }) },
    }
  }
  return {
    title: 'News',
    description: 'Latest news from Forza Karate Club — competition results, grading updates, and club announcements.',
    alternates: { canonical: '/news' },
  }
}

export default async function NewsPage({ searchParams }: { searchParams: Promise<NewsSearchParams> }) {
  const posts = await getAllPosts()
  const sp = await searchParams
  // Old duplicate WordPress category merged into 'preparation-training'.
  const ALIASES: Record<string, string> = { 'preparation-training-2': 'preparation-training' }
  if (sp.category && ALIASES[sp.category]) redirect(`/news?category=${ALIASES[sp.category]}${sp.page ? `&page=${sp.page}` : ''}`)
  const cats = categoriesFromPosts(posts)
  const groups = groupNewsCategories(cats)
  const dojo = parseDojoFilter(sp.dojo)
  const gradingDojoView = !!(dojo && isGradingNewsCategoryParam(sp.category))
  const active = gradingDojoView ? undefined : cats.find((c) => c.slug === sp.category)
  const list = gradingDojoView && dojo
    ? gradingNewsForDojo(posts, dojo)
    : active
      ? posts.filter((p) => p.categories.some((c) => c.slug === active.slug))
      : posts
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE))
  const page = Math.min(pages, Math.max(1, parseInt(sp.page ?? '1', 10) || 1))
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const href = (p: number) =>
    gradingDojoView && dojo
      ? newsListHref({ category: 'grading', dojo, page: p })
      : newsCategoryHref(active?.slug, p)
  const chip = (on: boolean) =>
    `px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${on ? 'bg-[#111111] text-white border-[#111111]' : 'bg-white text-gray-600 border-black/12 hover:border-black/25'}`
  const heading = gradingDojoView && dojo ? `${DOJO_FILTER_LABELS[dojo]} grading news` : active ? active.name : 'News'
  const intro = gradingDojoView && dojo
    ? `Grading news for our ${DOJO_FILTER_LABELS[dojo]} dojo.`
    : 'Club announcements, competition results, and updates from the dojo.'

  return (
    <div className="bg-white">
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-black/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-0.5 bg-[#dc2626]" />
            <span className="text-sm font-medium text-[#dc2626] uppercase tracking-wider">{gradingDojoView ? 'Gradings' : 'News'}</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-[#111111] mb-4">{heading}</h1>
          <p className="text-xl text-gray-500 max-w-2xl">{intro}</p>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid gap-10 lg:grid-cols-[minmax(0,1fr)_240px]">
          <div className="text-sm -mt-6 lg:mt-0 lg:col-start-2 lg:row-start-1">
            <NewsCategoryNav groups={groups} allCount={posts.length} activeSlug={active?.slug} />
          </div>
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
          <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((p) => (
              <article key={p.slug} className="group rounded-2xl border border-black/5 overflow-hidden bg-white hover:shadow-md transition-shadow">
                <Link href={`/news/${p.slug}`} className="block">
                  <NewsCardImage thumb={cardThumbnail(p)} hoverZoom />
                  <div className="p-5">
                    <p className="text-xs text-gray-400 mb-2"><time dateTime={p.date}>{formatDate(p.date)}</time>{p.categories[0] ? ` · ${p.categories[0].name}` : ''}</p>
                    <h2 className="font-bold text-[#111111] leading-snug mb-2 group-hover:text-[#dc2626]">{p.title}</h2>
                    <p className="text-sm text-gray-500 line-clamp-3">{p.excerpt}</p>
                  </div>
                </Link>
              </article>
            ))}
          </div>

          {gradingDojoView && shown.length === 0 && (
            <p className="text-gray-500">No grading news for this dojo yet.</p>
          )}

          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2 flex-wrap text-sm">
              {page > 1 && <Link href={href(page - 1)} className={chip(false)}>← Newer</Link>}
              <span className="px-3 text-gray-500">Page {page} of {pages}</span>
              {page < pages && <Link href={href(page + 1)} className={chip(false)}>Older →</Link>}
            </nav>
          )}
          </div>
        </div>
      </section>
    </div>
  )
}
