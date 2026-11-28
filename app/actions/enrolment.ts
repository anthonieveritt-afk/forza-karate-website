'use server'

import { enrolmentGuardDecision, enrolmentSecret, issueEnrolmentToken } from '@/lib/enrolment-guard'
import { normalizeJoinCode, validateOfficeAccessCode } from '@/lib/officeAccessCode'

export interface EnrolmentData {
  firstName: string
  lastName: string
  dateOfBirth: string
  gender: string
  email: string
  phone: string
  addressLine1: string
  addressLine2?: string
  town: string
  postcode: string
  parentFirstName?: string
  parentLastName?: string
  parentEmail?: string
  parentPhone?: string
  parentRelationship?: string
  emergencyName: string
  emergencyPhone: string
  emergencyRelationship: string
  medicalConditions?: string
  /** Explicit consent to use the medical notes. Required whenever medicalConditions is not empty. */
  medicalConsent?: boolean
  dojo: string
  classTime: string
  currentBelt: string
  membershipType: string
  heardAboutUs?: string
  discountCode?: string
  enrolmentToken?: string
  companyUrl?: string
}

const DEFAULT_HONBU = 'https://forza-club-honbu-production.up.railway.app'
const CONTACT = 'hello@forzakarate.co.uk'

export async function getEnrolmentToken(): Promise<string> {
  const secret = enrolmentSecret()
  if (!secret) throw new Error('Enrolment is not available just now.')
  return issueEnrolmentToken(secret)
}


export async function validateDiscountCode(code: string): Promise<{
  valid: boolean
  discountPercent?: number
  discountLabel?: string
  message?: string
}> {
  return validateOfficeAccessCode(code)
}

export async function submitEnrolment(data: EnrolmentData): Promise<{ memberId: number }> {
  const honbuUrl = (process.env.CLUB_HONBU_URL || DEFAULT_HONBU).replace(/\/$/, '')
  const honbuSecret = process.env.CLUB_HONBU_WEBHOOK_SECRET?.trim()
  if ((data.companyUrl ?? '').trim()) {
    return { memberId: 0 }
  }
  if (!honbuSecret) {
    console.error(
      'Enrolment: CLUB_HONBU_WEBHOOK_SECRET is not set in Vercel. Enrolment NOT submitted to Club Honbu.',
    )
    throw new Error(
      `Sorry, online enrolment isn't available just now. Please email ${CONTACT} or speak to your instructor.`,
    )
  }
  const decision = enrolmentGuardDecision({
    honeypot: data.companyUrl,
    token: data.enrolmentToken,
    secret: enrolmentSecret(),
  })
  if (decision === 'silent_drop') {
    return { memberId: 0 }
  }
  if (decision === 'refresh') {
    throw new Error('Please refresh the page and try again.')
  }

  if ((data.medicalConditions ?? '').trim() && data.medicalConsent !== true) {
    throw new Error('Please tick the box to consent to us using the medical information you entered, or clear the medical notes.')
  }

  const enteredCode = normalizeJoinCode(data.discountCode)
  let discountCode = ''
  if (enteredCode) {
    const checked = await validateOfficeAccessCode(enteredCode)
    if (!checked.valid) {
      throw new Error(checked.message || "That code isn't valid")
    }
    discountCode = enteredCode
  }

  const res = await fetch(`${honbuUrl}/api/webhooks/formsmarts/licence?token=${encodeURIComponent(honbuSecret)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      'First Name': data.firstName,
      'Last Name': data.lastName,
      Email: data.email,
      Phone: data.phone,
      'Date of Birth': data.dateOfBirth || '',
      Address: data.addressLine1 || '',
      'Post Code': data.postcode || '',
      'Parent Name': data.parentFirstName
        ? `${data.parentFirstName} ${data.parentLastName ?? ''}`.trim()
        : '',
      'Emergency Contact': data.emergencyName || '',
      'Emergency Phone': data.emergencyPhone || '',
      Medical: data.medicalConditions || '',
      Belt: data.currentBelt || '',
      'Which Club': data.dojo || '',
      'Preferred Class': data.classTime || '',
      'Licence Type': data.membershipType || 'Student',
      Source: 'Forza website join form',
      'Join Flow': 'website',
      'Discount Code': discountCode,
    }),
  })

  if (!res.ok) {
    const body = await res.text().catch(() => '')
    console.error('Club Honbu licence webhook failed:', res.status, body.slice(0, 300))
    throw new Error(
      `Sorry, we couldn't submit your enrolment just now. Please try again, or email ${CONTACT}.`,
    )
  }

  const json = await res.json().catch(() => ({}))
  return { memberId: json.memberId ?? 0 }
}
