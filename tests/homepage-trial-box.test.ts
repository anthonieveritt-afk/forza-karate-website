import { existsSync, readFileSync, statSync } from 'fs'
import { describe, expect, it } from 'vitest'

describe('homepage trial box', () => {
  const hero = readFileSync('components/sections/Hero.tsx', 'utf8')
  const box = readFileSync('components/sections/TrialBox.tsx', 'utf8')
  const page = readFileSync('app/page.tsx', 'utf8')
  const trialForm = readFileSync('components/forms/TrialClassForm.tsx', 'utf8')

  it('uses the agreed £10 trial copy and never says free trial', () => {
    expect(box).toContain("'Try a Karate Class'")
    expect(box).toContain("'£10 trial class. No kit needed. Children & adults welcome.'")
    expect(box).toContain("'Book a £10 trial class'")
    expect(box).toContain("href: '/trial-class'")
    expect(box.toLowerCase()).not.toMatch(/free trial/)
    expect(box.toLowerCase()).not.toMatch(/free white belt/)
    expect(box.toLowerCase()).not.toMatch(/\bfree\b/)
  })

  it('sits in the homepage hero, to the right of the carousel on desktop', () => {
    expect(hero).toContain('import TrialBox')
    expect(hero).toContain('<TrialBox variant={variant} />')
    expect(hero).toContain('md:grid-cols-[minmax(0,1fr)_22rem]')
    expect(hero).toContain('lg:grid-cols-[minmax(0,1fr)_26rem]')
    expect(page).toContain('HeroFromQuery')
    expect(page).toContain('Suspense')
  })

  it('keeps the four existing homepage buttons and the carousel', () => {
    expect(hero).toContain('Book a £10 Trial')
    expect(hero).toContain('Join Now')
    expect(hero).toContain('View Classes')
    expect(hero).toContain('Safeguarding Code')
    expect(hero).toContain('adTrial')
    expect(hero).toContain("href: '/trial-class'")
  })

  it('ships option B as a query-param variant with an AI placeholder cut-out', () => {
    expect(hero).toContain("params.get('trialBox') === 'b'")
    expect(box).toContain('/images/hero/trial-box-student-placeholder-ai.webp')
    expect(box).toMatch(/AI placeholder/i)
    expect(box).toMatch(/not a real club member/i)
    expect(existsSync('public/images/hero/trial-box-student-placeholder-ai.webp')).toBe(true)
    expect(statSync('public/images/hero/trial-box-student-placeholder-ai.webp').size).toBeLessThan(80_000)
  })

  it('puts the exact header logo on a white badge on option B, with the cut-out hands in front', () => {
    expect(box).toContain('src="/forza-logo.webp"')
    expect(box).toContain('showLogo')
    expect(box).toContain('z-20')
    expect(box).toContain('z-10')
    expect(box).toMatch(/bg-white rounded-xl/)
    expect(existsSync('public/forza-logo.webp')).toBe(true)
    expect(box).not.toContain('forza-logo-white')
    // Option A is the default and does not force the logo
    expect(box).toMatch(/if \(variant !== 'b'\)[\s\S]*return <BoxCard \/>/)
  })

  it('collects name, age, email and club on both options and prefills the trial-class form', () => {
    expect(box).toContain('data-testid="trial-box-form"')
    expect(box).toContain('name="parentName"')
    expect(box).toContain('name="age"')
    expect(box).toContain('name="email"')
    expect(box).toContain('name="preferredDojo"')
    expect(box).toContain('type="email"')
    expect(box).toContain('type="number"')
    expect(box).toContain('required')
    expect(box).toContain('value="rayleigh"')
    expect(box).toContain('value="upminster"')
    expect(box).toContain('value="no-preference"')
    expect(box).toContain('method="get"')
    expect(box).toContain("action={href}")

    expect(trialForm).toContain("params.get('parentName')")
    expect(trialForm).toContain("params.get('email')")
    expect(trialForm).toContain("params.get('age')")
    expect(trialForm).toContain("params.get('preferredDojo')")
    expect(trialForm).toContain('defaultValue={prefillName}')
    expect(trialForm).toContain('defaultValue={prefillEmail}')
    expect(trialForm).toContain('defaultValue={prefillAge}')
  })
})
