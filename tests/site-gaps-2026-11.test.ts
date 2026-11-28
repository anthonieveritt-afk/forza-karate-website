import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { parseConsent } from '@/lib/consent'
import { CONTENT_SECURITY_POLICY, SECURITY_HEADERS, PERMISSIONS_POLICY } from '@/lib/security-headers'
import { TERM_DATES, upcomingClosed, formatRange } from '@/lib/term-dates'
import { hidesMusicPlayer } from '@/components/layout/MusicPlayer'
import { membersEventLinks } from '@/lib/members/links'
import { HIDDEN_SLUGS, allPosts } from '@/lib/news'

const read = (p: string) => readFileSync(p, 'utf8')

describe('cookie consent', () => {
  it('parses stored choices and treats anything else as not chosen', () => {
    expect(parseConsent(null)).toBe('unset')
    expect(parseConsent('garbage')).toBe('unset')
    expect(parseConsent(JSON.stringify({ v: 1, choice: 'accepted' }))).toBe('accepted')
    expect(parseConsent(JSON.stringify({ v: 1, choice: 'rejected' }))).toBe('rejected')
    expect(parseConsent(JSON.stringify({ v: 2, choice: 'accepted' }))).toBe('unset')
  })
  it('layout no longer renders Analytics or MetaPixel directly; both sit behind the consent gate', () => {
    const layout = read('app/layout.tsx')
    expect(layout).not.toMatch(/<Analytics\s*\/>/)
    expect(layout).not.toMatch(/<MetaPixel\s*\/>/)
    expect(layout).toContain('<ConsentGatedTracking />')
    expect(layout).toContain('<CookieBanner />')
    const gate = read('components/tracking/ConsentGatedTracking.tsx')
    expect(gate).toMatch(/consent !== 'accepted'\) return null/)
  })
  it('footer and banner link to the cookie policy', () => {
    expect(read('components/layout/Footer.tsx')).toContain('/cookie-policy')
    expect(read('components/tracking/CookieBanner.tsx')).toContain('/cookie-policy')
  })
})

describe('security headers', () => {
  it('sends the five required headers', () => {
    const keys = SECURITY_HEADERS.map((h) => h.key)
    for (const k of ['Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy', 'X-Frame-Options']) expect(keys).toContain(k)
  })
  it('CSP still allows Stripe, GoCardless, Google Maps, YouTube, Meta Pixel and Vercel, and does not need Google Fonts', () => {
    for (const host of ['https://js.stripe.com', 'https://checkout.stripe.com', 'https://pay.gocardless.com', 'https://maps.google.com', 'https://www.youtube-nocookie.com', 'https://connect.facebook.net', 'https://www.facebook.com', 'https://va.vercel-scripts.com', 'https://*.up.railway.app'])
      expect(CONTENT_SECURITY_POLICY).toContain(host)
    expect(CONTENT_SECURITY_POLICY).not.toContain('fonts.googleapis.com')
    expect(CONTENT_SECURITY_POLICY).not.toContain('fonts.gstatic.com')
    expect(CONTENT_SECURITY_POLICY).toContain("frame-ancestors 'self'")
    expect(CONTENT_SECURITY_POLICY).toContain("object-src 'none'")
  })
  it('does not block fullscreen or autoplay used by the Forza Game iframe', () => {
    expect(PERMISSIONS_POLICY).not.toMatch(/fullscreen|autoplay/)
  })
})

describe('redirects', () => {
  const cfg = read('next.config.ts')
  it.each([
    ['/timetable', '/classes'],
    ['/pricing', '/classes#fees'],
    ['/book', '/trial-class'],
    ['/locations', '/dojos'],
  ])('%s goes to %s', (source, dest) => {
    expect(cfg).toContain(`{ source: '${source}', destination: '${dest}', permanent: true }`)
  })
  it('classes page has the #fees anchor', () => {
    expect(read('app/classes/page.tsx')).toContain('id="fees"')
  })
})

describe('term dates', () => {
  it('Rayleigh and Upminster differ at Whitsun 2027', () => {
    const r = TERM_DATES.find((d) => d.id === 'rayleigh')!
    const u = TERM_DATES.find((d) => d.id === 'upminster')!
    expect(r.closed.find((c) => c.start === '2027-05-31')).toMatchObject({ end: '2027-06-11', next: '2027-06-14' })
    expect(u.closed.find((c) => c.start === '2027-05-31')).toMatchObject({ end: '2027-06-04', next: '2027-06-07' })
  })
  it('hides finished breaks', () => {
    const r = TERM_DATES[0]
    expect(upcomingClosed(r, '2026-11-28').map((c) => c.label)).not.toContain('Autumn half-term')
    expect(upcomingClosed(r, '2026-11-28')[0].start).toBe('2026-12-21')
  })
  it('formats ranges in UK style', () => {
    expect(formatRange('2026-12-21', '2027-01-01')).toBe('Mon, 21 Dec 2026 – Fri, 1 Jan 2027')
  })
  it('is linked from the footer and sitemap', () => {
    expect(read('components/layout/Footer.tsx')).toContain('/term-dates')
    expect(read('app/sitemap.ts')).toContain('/term-dates')
  })
})

describe('trial buttons on the dojo pages', () => {
  it.each(['rayleigh', 'upminster'])('%s button goes to /trial-class with the dojo pre-selected and the price text unchanged', (d) => {
    const src = read(`app/dojos/${d}/page.tsx`)
    expect(src).toContain(`<Link href="/trial-class?dojo=${d}">`)
    expect(src).toContain(`Book a £10 Trial at ${d[0].toUpperCase() + d.slice(1)}`)
  })
  it('trial form reads ?dojo=', () => {
    const f = read('components/forms/TrialClassForm.tsx')
    expect(f).toContain("searchParams.get('dojo')")
  })
})

describe('/join consent', () => {
  const join = read('app/join/page.tsx')
  it('uses the UK day/month/year date input', () => {
    expect(join).toContain('UkDateOfBirthInput')
    expect(join).not.toContain('type="date"')
  })
  it('shows a required medical consent checkbox only when medical notes are entered', () => {
    expect(join).toMatch(/\{hasMedical && \(\s*<label[\s\S]*name="medicalConsent"[\s\S]*required/)
  })
  it('links the privacy policy', () => {
    expect(join).toContain('href="/privacy-policy"')
  })
  it('server rejects medical notes without consent', () => {
    expect(read('app/actions/enrolment.ts')).toMatch(/medicalConditions[\s\S]*medicalConsent !== true/)
  })
})

describe('content fixes', () => {
  it('music player is hidden on join, trial-class and contact only', () => {
    for (const p of ['/join', '/join/membership', '/trial-class', '/trial-class/success', '/contact']) expect(hidesMusicPlayer(p)).toBe(true)
    for (const p of ['/', '/classes', '/news', '/contact-us-old']) expect(hidesMusicPlayer(p)).toBe(false)
  })
  it('Kobe 3 Aug post no longer names JHKA', () => {
    const p = (allPosts.find((x) => x.slug.startsWith('kobe-selected-for-2026-commonwealth'))!)
    expect(JSON.stringify(p).toLowerCase()).not.toContain('jhka')
    expect(JSON.stringify(p)).not.toContain('J.Ward')
  })
  it('old Aug 2024 September-only trial post is hidden', () => {
    expect(HIDDEN_SLUGS.has('free-trial-classes-at-forza-karate-club-september-only')).toBe(true)
    expect(allPosts.find((x) => x.slug === 'free-trial-classes-at-forza-karate-club-september-only')).toBeUndefined()
  })
  it('passed awards evening link is gone from the header menus', () => {
    expect(membersEventLinks.some((l) => l.href.includes('awards-christmas-2026'))).toBe(false)
  })
  it('Claire Buss is 1st Kyu on /team to match /instructors and Forza Club Honbu', () => {
    expect(read('app/team/page.tsx')).toContain("name: 'Claire Buss', grade: '1st Kyu'")
    expect(read('app/instructors/page.tsx')).toMatch(/Claire Buss',\s*grade: '1st Kyu'/)
  })
  it('calendar count label is a single text node', () => {
    expect(read('app/calendar/page.tsx')).toContain("`${events.length} ${events.length === 1 ? 'event' : 'events'}`")
  })
  it('sponsor logo without a website is not a dead # link', () => {
    expect(read('components/layout/LogoTicker.tsx')).toContain("s.href !== '#'")
  })
  it('nav says Forza Club Honbu and the Members menu is click/keyboard driven', () => {
    const n = read('components/layout/Navbar.tsx')
    expect(n).toContain('Forza Club Honbu <ChevronDown')
    expect(n).toContain('aria-expanded={membersMenuOpen}')
    expect(n).toContain("e.key === 'Escape'")
  })
  it('skip link targets main content', () => {
    const l = read('app/layout.tsx')
    expect(l).toContain('href="#main-content"')
    expect(l).toContain('id="main-content"')
  })
  it('never says free trial in the new pages', () => {
    for (const f of ['app/term-dates/page.tsx', 'app/cookie-policy/page.tsx', 'components/tracking/CookieBanner.tsx']) expect(read(f).toLowerCase()).not.toContain('free trial')
  })
})

describe('Legal wording follow-up', () => {
  it('cookie policy names Meta Platforms Ireland Ltd and verified 90-day Pixel cookie lifetimes', () => {
    const p = read('app/cookie-policy/page.tsx')
    expect(p).toContain('Meta Platforms Ireland Ltd. _fbp lasts up to 90 days; _fbc up to 90 days.')
  })
  it('fk_utm is described as kept for this visit only, matching sessionStorage in the tracking code', () => {
    expect(read('lib/tracking.ts')).toContain("sessionStorage.setItem(STORE")
    expect(read('lib/tracking.ts')).toContain("sessionStorage.getItem(STORE")
    expect(read('app/cookie-policy/page.tsx')).toContain('Kept for this visit only')
  })
  it('join medical note and consent use Legal\'s UK GDPR wording', () => {
    const join = read('app/join/page.tsx')
    expect(join).toContain('Health information is special category personal data under UK GDPR.')
    expect(join).not.toContain('Health information is sensitive personal data.')
    expect(join).toContain('(and with emergency services if the student needs urgent care)')
    expect(join).toContain('If you withdraw it, we may not be able to let the student train until we can confirm it is safe.')
  })
  it('self-hosts Inter with next/font and does not load fonts.googleapis.com', () => {
    const layout = read('app/layout.tsx')
    const css = read('app/globals.css')
    expect(layout).toContain("from 'next/font/google'")
    expect(layout).toMatch(/Inter\(\{/)
    expect(css).not.toContain('fonts.googleapis.com')
    expect(css).toContain('var(--font-inter)')
  })
})
