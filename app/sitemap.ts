import type { MetadataRoute } from 'next'
import { getAllPosts } from '@/lib/honbu-news'
import { SITE_URL as BASE } from '@/lib/seo'

const routes = [
  '/',
  '/classes',
  '/classes/ninjas',
  '/classes/juniors',
  '/classes/seniors',
  '/dojos',
  '/dojos/rayleigh',
  '/dojos/upminster',
  '/karate-rayleigh',
  '/karate-upminster',
  '/gradings',
  '/team',
  '/gallery',
  '/shop',
  '/join',
  '/trial-class',
  '/calendar',
  '/news',
  '/instructors',
  '/hall-of-fame',
  '/safeguarding',
  '/privacy-policy',
  '/cookie-policy',
  '/term-dates',
  '/contact',
  '/downloads',
  '/faq',
  '/why-karate',
  '/dojo-dash',
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const posts = await getAllPosts()
  return [
    ...routes.map((path) => ({
      url: `${BASE}${path}`,
      lastModified: now,
      changeFrequency: (path === '/' || path === '/news' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
      priority: path === '/' ? 1 : 0.7,
    })),
    ...posts.map((p) => ({
      url: `${BASE}/news/${p.slug}`,
      lastModified: new Date(p.date),
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    })),
  ]
}
