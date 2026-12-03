import { RAYLEIGH_TIMETABLE, UPMINSTER_TIMETABLE, type TimetableSlot } from '@/lib/seo'

export type SiteNavLink = {
  href: string
  label: string
}

export type SiteNavColumn = {
  heading: string
  links: SiteNavLink[]
}

/**
 * Footer columns only. The header uses headerNavGroups so the two menus can
 * differ without changing these links.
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

export type HeaderVenue = {
  href: string
  label: string
  timetable: TimetableSlot[]
}

export type HeaderProgramme = SiteNavLink & {
  ageRange?: string
}

export type HeaderNavGroup = {
  id: string
  label: string
  href?: string
  links?: SiteNavLink[]
}

/** Venue pages first, with the class days, times and ages already on those pages. */
export const headerVenues: HeaderVenue[] = [
  { href: '/dojos/rayleigh', label: 'Rayleigh', timetable: RAYLEIGH_TIMETABLE },
  { href: '/dojos/upminster', label: 'Upminster', timetable: UPMINSTER_TIMETABLE },
]

/** Age ranges match the class pages: Ninjas 4–6, Juniors 7–10, Forza Club 11+ (adults welcome). */
export const headerClassProgrammes: HeaderProgramme[] = [
  { href: '/classes/ninjas', label: 'Forza Ninjas', ageRange: '4–6' },
  { href: '/classes/juniors', label: 'Kids / Juniors', ageRange: '7–10' },
  { href: '/classes/seniors', label: 'Forza Club', ageRange: '11+ and adults' },
  { href: '/classes', label: 'All classes' },
]

export const headerAboutLinks: SiteNavLink[] = [
  { href: '/instructors', label: 'Meet the Instructors' },
  { href: '/team', label: 'Team Forza' },
  { href: '/news', label: 'Club News' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/safeguarding', label: 'Safeguarding' },
  { href: '/hall-of-fame', label: 'Hall of Fame' },
]

/**
 * Existing booking or information pages only.
 * Awards Evening is omitted: the Nov 2026 event has ended, its page was removed,
 * and /events/awards-christmas-2026 now redirects to /calendar.
 */
export const headerEventsLinks: SiteNavLink[] = [
  { href: '/calendar', label: 'Club Calendar' },
  { href: '/members/events/super-champs', label: 'Super Champs' },
  { href: '/members/events/championships', label: 'Club Championships' },
  { href: '/members/events/prep-training', label: 'Squad training' },
  { href: '/gradings', label: 'Gradings' },
]

export const headerMembersLinks: SiteNavLink[] = [
  { href: '/members', label: 'Member Login' },
  { href: '/members/grading', label: 'Register to Grade' },
  { href: '/gradings', label: 'Belt Progression' },
  { href: '/members/licence', label: 'Licences' },
  { href: '/shop', label: 'Club Shop' },
  { href: '/downloads', label: 'Downloads' },
  { href: '/dojo-dash', label: 'Forza Game' },
]

export const headerContactLinks: SiteNavLink[] = [
  { href: '/contact', label: 'Contact' },
  { href: '/faq', label: 'FAQ' },
]

export const headerNavGroups: HeaderNavGroup[] = [
  { id: 'find-a-class', label: 'Find a Class' },
  { id: 'about', label: 'About Forza', links: headerAboutLinks },
  { id: 'events', label: 'Events', links: headerEventsLinks },
  { id: 'members', label: 'Members', links: headerMembersLinks },
  { id: 'contact', label: 'Contact', href: '/contact', links: headerContactLinks },
]

export const TRIAL_BOOKING_HREF = '/trial-class'
export const TRIAL_BOOKING_LABEL = 'Book a £10 Trial'

export const headerNavHrefs: string[] = [
  ...headerVenues.map((venue) => venue.href),
  ...headerClassProgrammes.map((programme) => programme.href),
  ...headerAboutLinks.map((link) => link.href),
  ...headerEventsLinks.map((link) => link.href),
  ...headerMembersLinks.map((link) => link.href),
  ...headerContactLinks.map((link) => link.href),
  TRIAL_BOOKING_HREF,
]
