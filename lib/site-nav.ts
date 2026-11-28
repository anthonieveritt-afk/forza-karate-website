export type SiteNavLink = {
  href: string
  label: string
}

export type SiteNavItem = SiteNavLink & {
  children?: SiteNavLink[]
}

/**
 * Public top navigation. Parents with children are still clickable
 * (desktop hover / mobile accordion for the sub-links).
 *
 * Leftover former top-bar links:
 * - Dojos → under DOJO
 * - Gallery → under Latest News
 * - Downloads and Games (formerly Forza Game) → under Other
 * - FAQ is its own top-level item
 *
 * Sub-links without a dedicated page use the closest existing route:
 * - Club news → /news?category=club-news
 * - Competition → /news?category=competitions
 * - Gradings Rayleigh / Upminster → the dojo pages (no per-dojo grading
 *   page, anchor or filter exists on /gradings)
 */
export const siteNavItems: SiteNavItem[] = [
  {
    href: '/dojos',
    label: 'DOJO',
    children: [
      { href: '/classes', label: 'Classes' },
      { href: '/dojos', label: 'Dojos' },
    ],
  },
  {
    href: '/instructors',
    label: "Who's who",
    children: [
      { href: '/instructors', label: 'Instructors' },
      { href: '/team', label: 'Team' },
    ],
  },
  {
    href: '/gradings',
    label: 'Gradings',
    children: [
      { href: '/dojos/rayleigh', label: 'Rayleigh' },
      { href: '/dojos/upminster', label: 'Upminster' },
    ],
  },
  { href: '/shop', label: 'Shop' },
  {
    href: '/news',
    label: 'Latest News',
    children: [
      { href: '/news?category=club-news', label: 'Club news' },
      { href: '/news?category=competitions', label: 'Competition' },
      { href: '/gallery', label: 'Gallery' },
    ],
  },
  { href: '/faq', label: 'FAQ' },
  {
    href: '/downloads',
    label: 'Other',
    children: [
      { href: '/downloads', label: 'Downloads' },
      { href: '/dojo-dash', label: 'Games' },
    ],
  },
]
