export type SiteNavLink = {
  href: string
  label: string
}

export type SiteNavColumn = {
  heading: string
  links: SiteNavLink[]
}

/**
 * Shared public-site links for the header menu and the footer.
 * Keep the three columns, labels and hrefs in this one list.
 */
export const siteNavColumns: SiteNavColumn[] = [
  {
    heading: 'Training',
    links: [
      { href: '/classes', label: 'Classes' },
      { href: '/classes/ninjas', label: 'Forza Ninjas' },
      { href: '/classes/juniors', label: 'Forza Juniors' },
      { href: '/classes/seniors', label: 'Forza Club' },
      { href: '/gradings', label: 'Gradings' },
      { href: '/calendar', label: 'Calendar' },
    ],
  },
  {
    heading: 'Club',
    links: [
      { href: '/team', label: 'Team Forza' },
      { href: '/instructors', label: 'Instructors' },
      { href: '/hall-of-fame', label: 'Hall of Fame' },
      { href: '/gallery', label: 'Gallery' },
      { href: '/shop', label: 'Shop' },
      { href: '/join', label: 'Join Today' },
    ],
  },
  {
    heading: 'Info',
    links: [
      { href: '/dojos/rayleigh', label: 'Rayleigh Dojo' },
      { href: '/dojos/upminster', label: 'Upminster Dojo' },
      { href: '/safeguarding', label: 'Safeguarding' },
      { href: '/privacy-policy', label: 'Privacy Policy' },
      { href: '/downloads', label: 'Downloads' },
      { href: '/faq', label: 'FAQ' },
      { href: '/dojo-dash', label: 'Forza Game (learning game)' },
      { href: '/contact', label: 'Contact' },
    ],
  },
]

export const siteNavLinks: SiteNavLink[] = siteNavColumns.flatMap((column) => column.links)
