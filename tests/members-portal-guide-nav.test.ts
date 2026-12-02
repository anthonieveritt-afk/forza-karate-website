import { existsSync, readFileSync } from 'fs'
import { describe, it, expect } from 'vitest'
import { membersCoreLinks, membersEventLinks, membersPortalGuideLink } from '@/lib/members/links'

const GUIDE_HREF = '/guides/members-portal-guide.pdf'
const GUIDE_LABEL = 'Portal Guide (PDF)'
const GUIDE_FILE = 'public/guides/members-portal-guide.pdf'

describe('Members portal guide PDF in the logged-in portal menu', () => {
  it('points at the existing members how-to PDF and opens it in a new tab', () => {
    expect(existsSync(GUIDE_FILE)).toBe(true)
    expect(membersPortalGuideLink.href).toBe(GUIDE_HREF)
    expect(membersPortalGuideLink.label).toBe(GUIDE_LABEL)
    expect(membersPortalGuideLink.newTab).toBe(true)
    expect(membersPortalGuideLink.external).toBeFalsy()
  })

  it('is not in the public Members dropdown lists, so guests and the site header do not show it', () => {
    expect(membersCoreLinks.some((l) => l.href === GUIDE_HREF)).toBe(false)
    expect(membersEventLinks.some((l) => l.href === GUIDE_HREF)).toBe(false)

    const navbar = readFileSync('components/layout/Navbar.tsx', 'utf8')
    expect(navbar).not.toContain('membersPortalGuideLink')
    expect(navbar).not.toContain(GUIDE_HREF)

    const footer = readFileSync('components/layout/Footer.tsx', 'utf8')
    expect(footer).not.toContain(GUIDE_HREF)
  })

  it('is rendered in the logged-in members sidebar (desktop and mobile)', () => {
    const sidebar = readFileSync('components/members/MembersSidebar.tsx', 'utf8')
    expect(sidebar).toContain('membersPortalGuideLink')
  })

  it('is not wired into the website admin area', () => {
    const adminPage = readFileSync('app/admin/page.tsx', 'utf8')
    const adminGallery = readFileSync('app/admin/gallery/page.tsx', 'utf8')
    expect(adminPage).not.toContain('membersPortalGuideLink')
    expect(adminPage).not.toContain(GUIDE_HREF)
    expect(adminGallery).not.toContain('membersPortalGuideLink')
    expect(adminGallery).not.toContain(GUIDE_HREF)
  })

  it('does not use Club Honbu or free-trial wording in the new menu copy', () => {
    const links = readFileSync('lib/members/links.ts', 'utf8')
    const sidebar = readFileSync('components/members/MembersSidebar.tsx', 'utf8')
    for (const src of [links, sidebar, membersPortalGuideLink.label, membersPortalGuideLink.href]) {
      expect(src).not.toMatch(/Club Honbu/i)
      expect(src).not.toMatch(/free trial/i)
    }
  })
})
