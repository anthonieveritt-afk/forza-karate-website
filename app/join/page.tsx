'use client'

import { useEffect, useState } from 'react'
import { CheckCircle, ArrowRight, ShoppingBag, CreditCard, Shield } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import { getEnrolmentToken, submitEnrolment, validateDiscountCode } from '@/app/actions/enrolment'
import { HONEYPOT_FIELD } from '@/lib/enrolment-guard'
import { saveJoinPrefill } from '@/lib/joinPrefill'
import { UkDateOfBirthInput } from '@/components/UkDateOfBirthInput'

const rayleighClasses = [
  'Tuesday 6:15–7pm — Ages 4–10 (all grades)',
  'Tuesday 7–8pm — 11 yrs+ (all grades)',
  'Friday 3:40–4:40pm — after-school club (Rayleigh Primary School pupils only)',
  'Saturday 10–11am — 4 yrs+ (all ages)',
]

const upminsterClasses = [
  'Wednesday 4–4:30pm — Beginner infants (4–6 yrs)',
  'Wednesday 4:30–5pm — Infant all grades (4–6 yrs)',
  'Wednesday 5–5:45pm — Junior all grades (7–10 yrs)',
  'Wednesday 5:45–7pm — Senior all grades (11 yrs+)',
]

const licenceStep = {
  icon: Shield,
  title: 'Apply for your licence & insurance',
  desc: 'All members need an FKA licence. Takes a few minutes to complete.',
  href: '/join/apply-licence',
  cta: 'Apply for Licence →',
}

const ddStep = {
  icon: CreditCard,
  title: 'Complete your membership',
  desc: 'Membership, karate suit, FKA licence and monthly Direct Debit in one form. Safe, easy, cancel anytime.',
  href: '/join/membership',
  cta: 'Set up Direct Debit →',
}

const belts = ['None (complete beginner)', 'White', 'Red', 'Yellow', 'Orange', 'Green', 'Blue', 'Purple', 'Brown', 'Black']
const heardOptions = ['Google / Search', 'Social media', 'Friend or family', 'School', 'Local leaflet / poster', 'Walked past the dojo', 'Other']

export default function JoinPage() {
  const [dojo, setDojo] = useState('')
  const [dob, setDob] = useState('')
  const [medical, setMedical] = useState('')
  const [medicalConsent, setMedicalConsent] = useState(false)
  const hasMedical = medical.trim().length > 0
  const [showExtra, setShowExtra] = useState(false)
  // Under 18 unless the date of birth says otherwise (most students are children).
  const isAdult = (() => { if (!dob) return false; const d = new Date(dob), n = new Date(); let a = n.getFullYear() - d.getFullYear(); if (n.getMonth() < d.getMonth() || (n.getMonth() === d.getMonth() && n.getDate() < d.getDate())) a--; return a >= 18 })()
  const [membershipType, setMembershipType] = useState('single')
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [enrolMemberId, setEnrolMemberId] = useState<number | null>(null)
  const [enrolmentToken, setEnrolmentToken] = useState('')
  const [discountInput, setDiscountInput] = useState('')
  const [discountApplied, setDiscountApplied] = useState<{ code: string; label: string } | null>(null)
  const [discountError, setDiscountError] = useState('')
  const [discountLoading, setDiscountLoading] = useState(false)
  const [submitError, setSubmitError] = useState('')

  useEffect(() => {
    let cancelled = false
    getEnrolmentToken().then((tok) => { if (!cancelled) setEnrolmentToken(tok) }).catch(() => {})
    return () => { cancelled = true }
  }, [])

  const classes = dojo === 'rayleigh' ? rayleighClasses : dojo === 'upminster' ? upminsterClasses : []

  const nextSteps = [ddStep]

  async function applyDiscountCode() {
    const code = discountInput.trim()
    if (!code) return
    setDiscountLoading(true)
    setDiscountError('')
    try {
      const result = await validateDiscountCode(code)
      if (result.valid && result.discountLabel) {
        setDiscountApplied({ code: code.toUpperCase(), label: result.discountLabel })
        setDiscountError('')
      } else {
        setDiscountApplied(null)
        setDiscountError(result.message || "That code isn't valid")
      }
    } catch {
      setDiscountApplied(null)
      setDiscountError("We couldn't check that code just now. Please try again.")
    } finally {
      setDiscountLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitError('')
    if (hasMedical && !medicalConsent) {
      setSubmitError('Please tick the box to consent to us using the medical information you entered, or clear the medical notes.')
      setStatus('error')
      return
    }
    setStatus('loading')
    const typedCode = discountInput.trim()
    if (typedCode && !discountApplied) {
      const result = await validateDiscountCode(typedCode)
      if (!result.valid || !result.discountLabel) {
        setDiscountError(result.message || "That code isn't valid")
        setStatus('idle')
        return
      }
      setDiscountApplied({ code: typedCode.toUpperCase(), label: result.discountLabel })
    }

    const f = new FormData(e.currentTarget)
    const g = (k: string) => f.get(k) as string
    try {
      const result = await submitEnrolment({
        firstName: g('firstName'),
        lastName: g('lastName'),
        dateOfBirth: g('dateOfBirth'),
        gender: g('gender'),
        email: isAdult ? g('email') : g('parentEmail'),
        phone: isAdult ? g('phone') : g('parentPhone'),
        addressLine1: g('addressLine1'),
        addressLine2: g('addressLine2') || undefined,
        town: g('town'),
        postcode: g('postcode'),
        parentFirstName: g('parentFirstName') || undefined,
        parentLastName: g('parentLastName') || undefined,
        parentEmail: g('parentEmail') || undefined,
        parentPhone: g('parentPhone') || undefined,
        parentRelationship: g('parentRelationship') || undefined,
        // Child: parent/guardian is the emergency contact unless a second one is added.
        emergencyName: g('emergencyName') || (isAdult ? '' : `${g('parentFirstName') ?? ''} ${g('parentLastName') ?? ''}`.trim()),
        emergencyPhone: g('emergencyPhone') || (isAdult ? '' : g('parentPhone')),
        emergencyRelationship: g('emergencyRelationship') || (isAdult ? '' : g('parentRelationship')),
        medicalConditions: g('medicalConditions') || undefined,
        medicalConsent: hasMedical ? medicalConsent : undefined,
        dojo: g('dojo'),
        classTime: g('classTime'),
        currentBelt: g('currentBelt'),
        membershipType: g('membershipType'),
        heardAboutUs: g('heardAboutUs') || undefined,
        discountCode: discountApplied?.code || typedCode || undefined,
        enrolmentToken: g('enrolmentToken') || enrolmentToken,
        companyUrl: g(HONEYPOT_FIELD) || '',
      })
      // Carry everything already answered to /join/membership so dojo, class, DOB etc. are not asked again.
      saveJoinPrefill({
        dojo: g('dojo'), classTime: g('classTime'),
        firstName: g('firstName'), surname: g('lastName'), dateOfBirth: g('dateOfBirth'),
        belt: g('currentBelt'), medical: g('medicalConditions') || '',
        parent: isAdult
          ? { givenName: g('firstName'), familyName: g('lastName'), email: g('email'), phone: g('phone'), address: [g('addressLine1'), g('addressLine2')].filter(Boolean).join(', '), city: g('town'), postCode: g('postcode') }
          : { givenName: g('parentFirstName') || '', familyName: g('parentLastName') || '', email: g('parentEmail') || '', phone: g('parentPhone') || '', address: [g('addressLine1'), g('addressLine2')].filter(Boolean).join(', '), city: g('town'), postCode: g('postcode') },
        emergency: { name: g('emergencyName') || '', phone: g('emergencyPhone') || '' },
        discountCode: (discountApplied?.code || typedCode || '').toUpperCase() || undefined,
      })
      const mid = result.memberId || 0
      setEnrolMemberId(mid || null)
      if (mid > 0 && typeof window !== 'undefined') {
        sessionStorage.setItem('pendingEnrolMemberId', String(mid))
      }
      setStatus('done')
    } catch (err) {
      const message = err instanceof Error ? err.message : ''
      if (message && /code/i.test(message)) {
        setDiscountError(message)
        setStatus('idle')
        return
      }
      setSubmitError(message || '')
      setStatus('error')
    }
  }

  const input = 'w-full h-11 px-4 rounded-xl border border-black/12 bg-white text-[#111111] text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#dc2626] focus:border-transparent transition'
  const label = 'block text-sm font-medium text-[#111111] mb-1.5'
  const req = <span className="text-[#dc2626]">*</span>
  const dobBox = 'w-full h-11 px-2 rounded-xl border border-black/12 bg-white text-[#111111] text-base sm:text-sm text-center tabular-nums placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#dc2626] focus:border-transparent transition'
  const dobFieldset = "min-w-0 [&>legend]:whitespace-nowrap [&>legend]:after:ml-1 [&>legend]:after:text-[#dc2626] [&>legend]:after:content-['*'] [&_label]:sr-only [&_.flex>div]:flex-1 [&_.flex>div:last-child]:flex-[1.6]"
  const sectionTitle = 'text-base font-bold text-[#111111] mb-4 pt-2 border-t border-black/6 mt-2'

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-black/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-0.5 bg-[#dc2626]" />
            <span className="text-sm font-medium text-[#dc2626] uppercase tracking-wider">Join</span>
          </div>
          <h1 className="text-5xl font-bold text-[#111111] mb-4">Join Forza Karate Club</h1>
          <p className="text-xl text-gray-500 max-w-2xl">
            Ready to join? Fill in your details below to enrol and we&apos;ll be in touch to confirm your place, class and start date.
          </p>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mx-auto">

          {status === 'done' ? (
            <div>
              <div className="text-center mb-12">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-3xl font-bold text-[#111111] mb-2">Enrolment received!</h2>
                <p className="text-gray-500 max-w-md mx-auto">
                  Thank you — we&apos;ll be in touch shortly to confirm your place. In the meantime, get ahead with the steps below.
                </p>
              </div>
              <h3 className="text-lg font-bold text-[#111111] mb-5">Complete your membership</h3>
              <div className="space-y-4">
                {nextSteps.map((step, i) => (
                  <a key={i} href={`${step.href}?from=join`}
                    className="flex items-start gap-4 p-5 rounded-2xl border border-black/8 hover:border-[#dc2626] hover:shadow-sm transition-all group">
                    <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0">
                      <step.icon className="h-5 w-5 text-[#dc2626]" />
                    </div>
                    <div className="flex-1">
                      <span className="text-xs font-bold text-[#dc2626] bg-red-50 px-2 py-0.5 rounded-full">Step {i + 1}</span>
                      <p className="font-semibold text-[#111111] text-sm mt-1 mb-1">{step.title}</p>
                      <p className="text-xs text-gray-500 mb-2">{step.desc}</p>
                      <span className="text-xs font-semibold text-[#dc2626] group-hover:underline">{step.cta}</span>
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-300 group-hover:text-[#dc2626] flex-shrink-0 mt-3 transition-colors" />
                  </a>
                ))}
              </div>

              {/* Family discount note */}
              <div className="mt-8 p-4 rounded-xl bg-[#fafaf9] border border-black/6 text-xs text-gray-500 leading-relaxed">
                <strong className="text-[#111111]">Family discount</strong> — available for immediate family (parent + child/children) registering together. Extended family members (cousins, aunts, uncles, grandparents) are not eligible.
              </div>
            </div>

          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <input type="hidden" name="enrolmentToken" value={enrolmentToken} />
              <div aria-hidden="true" className="absolute -left-[10000px] h-0 w-0 overflow-hidden" tabIndex={-1}>
                <label htmlFor={HONEYPOT_FIELD}>Company website</label>
                <input id={HONEYPOT_FIELD} name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
              </div>

              {status === 'error' && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm text-center">
                  {submitError || 'Something went wrong — please try again or email us at hello@forzakarate.co.uk'}
                </div>
              )}

              {/* ── Membership type ── */}
              <div>
                <p className={label}>Membership type {req}</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'single',     label: 'Single — £50/mo',        sub: '1 student · 12 monthly payments' },
                    { value: 'family2',    label: 'Siblings — £90/mo',      sub: '2 students · immediate family only' },
                    { value: 'family3plus',label: 'Family — £120/mo',       sub: '3 or more students · immediate family only' },
                  ].map((opt) => (
                    <label key={opt.value}
                      className={`flex flex-col gap-0.5 p-3.5 rounded-xl border cursor-pointer transition-all ${membershipType === opt.value ? 'border-[#dc2626] bg-red-50' : 'border-black/10 hover:border-black/20'}`}>
                      <input type="radio" name="membershipType" value={opt.value} checked={membershipType === opt.value}
                        onChange={() => setMembershipType(opt.value)} className="sr-only" />
                      <span className="text-sm font-semibold text-[#111111]">{opt.label}</span>
                      <span className="text-xs text-gray-400">{opt.sub}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* ── Student details ── */}
              <p className={sectionTitle}>Student details</p>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>First name {req}</label>
                  <input name="firstName" type="text" required placeholder="First name" className={input} />
                </div>
                <div>
                  <label className={label}>Last name {req}</label>
                  <input name="lastName" type="text" required placeholder="Last name" className={input} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  {/* Day / Month / Year boxes (UK order). Submits YYYY-MM-DD, same as before. */}
                  <UkDateOfBirthInput
                    name="dateOfBirth"
                    required
                    legend="Date of birth"
                    value={dob}
                    onChange={setDob}
                    inputClassName={dobBox}
                    className={dobFieldset}
                  />
                </div>
                <div>
                  <label className={label}>Gender</label>
                  <select name="gender" className={input}>
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="prefer_not">Prefer not to say</option>
                  </select>
                </div>
              </div>

              {isAdult && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>Email {req}</label>
                  <input name="email" type="email" required placeholder="you@example.com" className={input} />
                </div>
                <div>
                  <label className={label}>Phone {req}</label>
                  <input name="phone" type="tel" required placeholder="07700 000000" className={input} />
                </div>
              </div>
              )}

              <div>
                <label className={label}>Address line 1 {req}</label>
                <input name="addressLine1" type="text" required placeholder="House number and street" className={input} />
              </div>
              <div>
                <label className={label}>Address line 2 <span className="text-gray-400 font-normal">(optional)</span></label>
                <input name="addressLine2" type="text" placeholder="Flat, building, etc." className={input} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>Town / City {req}</label>
                  <input name="town" type="text" required placeholder="Town" className={input} />
                </div>
                <div>
                  <label className={label}>Postcode {req}</label>
                  <input name="postcode" type="text" required placeholder="SS6 7DD" className={input} />
                </div>
              </div>

              {!isAdult && (<>
              {/* ── Parent / Guardian ── */}
              <p className={sectionTitle}>Parent / Guardian {req}</p>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>Parent first name {req}</label>
                  <input name="parentFirstName" required type="text" placeholder="First name" className={input} />
                </div>
                <div>
                  <label className={label}>Parent last name {req}</label>
                  <input name="parentLastName" required type="text" placeholder="Last name" className={input} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>Parent email {req}</label>
                  <input name="parentEmail" required type="email" placeholder="parent@example.com" className={input} />
                </div>
                <div>
                  <label className={label}>Parent phone {req}</label>
                  <input name="parentPhone" required type="tel" placeholder="07700 000000" className={input} />
                </div>
              </div>
              <div>
                <label className={label}>Relationship to student {req}</label>
                <select name="parentRelationship" required className={input}>
                  <option value="">Select</option>
                  <option value="mother">Mother</option>
                  <option value="father">Father</option>
                  <option value="guardian">Guardian</option>
                  <option value="other">Other</option>
                </select>
              </div>
              </>)}

              {isAdult ? (<>
              {/* ── Emergency contact ── */}
              <p className={sectionTitle}>Emergency contact {req}</p>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>Name {req}</label>
                  <input name="emergencyName" type="text" required placeholder="Full name" className={input} />
                </div>
                <div>
                  <label className={label}>Phone {req}</label>
                  <input name="emergencyPhone" type="tel" required placeholder="07700 000000" className={input} />
                </div>
              </div>
              <div>
                <label className={label}>Relationship to student {req}</label>
                <select name="emergencyRelationship" required className={input}>
                  <option value="">Select</option>
                  <option value="mother">Mother</option>
                  <option value="father">Father</option>
                  <option value="guardian">Guardian</option>
                  <option value="spouse">Spouse / Partner</option>
                  <option value="sibling">Sibling</option>
                  <option value="friend">Friend</option>
                  <option value="other">Other</option>
                </select>
              </div>
              </>) : (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500">We&apos;ll use the parent or guardian above as the emergency contact — no need to repeat it.</p>
                  {!showExtra ? (
                    <button type="button" onClick={() => setShowExtra(true)} className="text-sm font-medium text-[#dc2626]">+ Add another emergency contact (optional, e.g. other parent or grandparent)</button>
                  ) : (<>
              {/* ── Second emergency contact <span className="text-gray-400 font-normal text-sm">(optional)</span> ── */}
              <p className={sectionTitle}>Emergency contact</p>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>Name</label>
                  <input name="emergencyName" type="text" placeholder="Full name" className={input} />
                </div>
                <div>
                  <label className={label}>Phone</label>
                  <input name="emergencyPhone" type="tel" placeholder="07700 000000" className={input} />
                </div>
              </div>
              <div>
                <label className={label}>Relationship to student</label>
                <select name="emergencyRelationship" className={input}>
                  <option value="">Select</option>
                  <option value="mother">Mother</option>
                  <option value="father">Father</option>
                  <option value="guardian">Guardian</option>
                  <option value="spouse">Spouse / Partner</option>
                  <option value="sibling">Sibling</option>
                  <option value="friend">Friend</option>
                  <option value="other">Other</option>
                </select>
              </div>
                  </>)}
                </div>
              )}

              {/* ── Medical ── */}
              <p className={sectionTitle}>Medical information</p>

              <div>
                <label className={label}>Medical conditions / notes <span className="text-gray-400 font-normal">(optional)</span></label>
                <textarea name="medicalConditions" rows={3} value={medical} onChange={e => setMedical(e.target.value)} aria-describedby="medical-privacy"
                  placeholder="Asthma, epilepsy, allergies, injuries, or anything else we should know..."
                  className="w-full px-4 py-3 rounded-xl border border-black/12 bg-white text-[#111111] text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#dc2626] focus:border-transparent transition resize-none" />
              </div>

              <p id="medical-privacy" className="text-xs text-gray-500 -mt-2">
                Health information is special category personal data under UK GDPR. We use it only to keep the student safe in class. See our{' '}
                <Link href="/privacy-policy" target="_blank" className="text-[#dc2626] underline underline-offset-2">privacy policy</Link>.
              </p>

              {/* Explicit consent, needed only when medical notes have been entered. */}
              {hasMedical && (
                <label className="flex items-start gap-3 rounded-xl border border-black/12 bg-[#fafaf9] p-4 text-sm text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    name="medicalConsent"
                    required
                    checked={medicalConsent}
                    onChange={e => setMedicalConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#dc2626]"
                  />
                  <span>
                    I consent to Forza Karate Club recording and using the medical information I have entered above, and sharing it with
                    instructors and first aiders (and with emergency services if the student needs urgent care), so the student can train safely. If the student is under 18, I am their parent or
                    guardian. I can withdraw this consent at any time by emailing hello@forzakarate.co.uk. If you withdraw it, we may not be able to let the student train until we can confirm it is safe. {req}
                  </span>
                </label>
              )}

              {/* ── Training preferences ── */}
              <p className={sectionTitle}>Training preferences</p>

              <div>
                <label className={label}>Dojo {req}</label>
                <select name="dojo" required value={dojo} onChange={e => setDojo(e.target.value)} className={input}>
                  <option value="">Select dojo</option>
                  <option value="rayleigh">Rayleigh — Rayleigh Primary School, SS6 7DD</option>
                  <option value="upminster">Upminster — St Lawrence Church Hall, RM14 2BB</option>
                </select>
              </div>

              {dojo && (
                <div>
                  <label className={label}>Preferred class time {req}</label>
                  <select name="classTime" required className={input}>
                    <option value="">Select class</option>
                    {classes.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className={label}>Current belt / experience</label>
                <select name="currentBelt" className={input}>
                  {belts.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              <div>
                <label className={label}>How did you hear about us?</label>
                <select name="heardAboutUs" className={input}>
                  <option value="">Select</option>
                  {heardOptions.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>

              {/* ── Discount / members code (validated server-side against Office Access Codes) ── */}
              <div data-testid="discount-code-field">
                <label className={label} htmlFor="discountCode">Members / discount code <span className="text-gray-400 font-normal">(optional)</span></label>
                {discountApplied ? (
                  <div data-testid="discount-code-applied" className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-green-200 bg-green-50">
                    <div>
                      <p className="text-sm font-semibold text-green-800">Code applied — {discountApplied.label}</p>
                      <p className="text-xs text-green-700 font-mono">{discountApplied.code}</p>
                    </div>
                    <button type="button" className="text-sm font-medium text-green-800 underline" onClick={() => { setDiscountApplied(null); setDiscountInput(''); setDiscountError('') }}>
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      id="discountCode"
                      data-testid="discount-code-input"
                      name="discountCode"
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      value={discountInput}
                      onChange={e => { setDiscountInput(e.target.value.toUpperCase()); setDiscountError('') }}
                      onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); applyDiscountCode() } }}
                      placeholder="Enter code if you have one"
                      className={input}
                    />
                    <Button type="button" data-testid="discount-code-apply" onClick={applyDiscountCode} disabled={discountLoading || !discountInput.trim()} className="shrink-0 h-11">
                      {discountLoading ? 'Checking…' : 'Apply'}
                    </Button>
                  </div>
                )}
                {discountError && <p data-testid="discount-code-error" className="mt-1.5 text-xs text-red-600">{discountError}</p>}
              </div>

              {/* ── Submit ── */}
              <div className="pt-2">
                <Button type="submit" size="lg" className="w-full" disabled={status === 'loading'}>
                  {status === 'loading' ? 'Submitting…' : 'Submit enrolment'}
                  {status !== 'loading' && <ArrowRight className="h-4 w-4" />}
                </Button>
                <p className="text-xs text-gray-500 text-center mt-3">
                  We use the details you give us to process your enrolment and run your membership. See our{' '}
                  <Link href="/privacy-policy" target="_blank" className="text-[#dc2626] underline underline-offset-2">privacy policy</Link> and{' '}
                  <Link href="/cookie-policy" target="_blank" className="text-[#dc2626] underline underline-offset-2">cookie policy</Link>.
                </p>
                <p className="text-xs text-gray-400 text-center mt-3">
                  We&apos;ll be in touch within 24 hours to confirm your enrolment and next steps.
                </p>
              </div>

            </form>
          )}
        </div>
      </section>
    </div>
  )
}
