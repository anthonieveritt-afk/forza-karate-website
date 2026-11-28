import { describe, expect, it } from 'vitest'
import { readFileSync } from 'fs'
import {
  allPosts,
  gradingNewsForDojo,
  isGradingPost,
  parseDojoFilter,
  postMentionsDojo,
} from '@/lib/news'
import { newsListHref } from '@/lib/news-category-groups'

const page = readFileSync('app/news/page.tsx', 'utf8')
const nav = readFileSync('lib/site-nav.ts', 'utf8')

describe('Grading news by dojo', () => {
  const rayleigh = gradingNewsForDojo(allPosts, 'rayleigh')
  const upminster = gradingNewsForDojo(allPosts, 'upminster')

  it('parses only the two live dojos', () => {
    expect(parseDojoFilter('rayleigh')).toBe('rayleigh')
    expect(parseDojoFilter('Upminster')).toBe('upminster')
    expect(parseDojoFilter('basildon')).toBeUndefined()
    expect(parseDojoFilter(undefined)).toBeUndefined()
  })

  it('lists real grading posts for each dojo and is not empty', () => {
    expect(rayleigh.length).toBeGreaterThanOrEqual(15)
    expect(upminster.length).toBeGreaterThanOrEqual(15)
    for (const p of rayleigh) {
      expect(isGradingPost(p)).toBe(true)
      expect(postMentionsDojo(p, 'rayleigh')).toBe(true)
    }
    for (const p of upminster) {
      expect(isGradingPost(p)).toBe(true)
      expect(postMentionsDojo(p, 'upminster')).toBe(true)
    }
  })

  it('uses the dojo news category, a name mention, or RPS for Rayleigh, without inventing posts', () => {
    const slugs = (list: typeof rayleigh) => list.map((p) => p.slug)
    expect(slugs(rayleigh)).toContain('grading-success-for-rayleigh-dojo')
    expect(slugs(rayleigh)).toContain('well-done-forza-at-our-recent-kyu-grading')
    expect(slugs(rayleigh)).toContain('rps-children-grade-up')
    expect(slugs(upminster)).toContain('upminster-students-grade-up')
    expect(slugs(upminster)).toContain('up-the-belts-at-upminster')
    expect(slugs(rayleigh)).not.toContain('upminster-students-grade-up')
    expect(slugs(upminster)).not.toContain('grading-success-for-rayleigh-dojo')
    // Shared post that mentions both dojos
    expect(slugs(rayleigh)).toContain('forza-grading-success')
    expect(slugs(upminster)).toContain('forza-grading-success')
    // Non-grading RPS class notice must stay out
    expect(slugs(rayleigh)).not.toContain('reminder-no-karate-at-rps')
  })

  it('wires the Gradings drop-down and /news?category=grading&dojo= filter', () => {
    expect(nav).toContain("/news?category=grading&dojo=rayleigh")
    expect(nav).toContain("/news?category=grading&dojo=upminster")
    expect(nav).not.toContain("/dojos/rayleigh', label: 'Rayleigh'")
    expect(page).toContain('gradingNewsForDojo')
    expect(page).toContain('parseDojoFilter')
    expect(newsListHref({ category: 'grading', dojo: 'rayleigh' })).toBe('/news?category=grading&dojo=rayleigh')
    expect(newsListHref({ category: 'grading', dojo: 'upminster', page: 2 })).toBe(
      '/news?category=grading&dojo=upminster&page=2',
    )
  })
})
