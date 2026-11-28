import {
  enrolmentGuardDecision,
  enrolmentSecret,
  issueEnrolmentToken,
} from '@/lib/enrolment-guard'

export {
  enrolmentGuardDecision,
  MIN_FILL_MS,
  MAX_TOKEN_AGE_MS,
} from '@/lib/enrolment-guard'
export type { GuardDecision } from '@/lib/enrolment-guard'

/** Reuse the same HMAC secret as /join so no new production env var is needed. */
export function contactFormSecret(): string {
  return enrolmentSecret()
}

export function issueContactToken(secret: string, now = Date.now()): string {
  return issueEnrolmentToken(secret, now)
}

/** A parent can paste one or two links; four or more is treated as junk. */
export const MAX_MESSAGE_LINKS = 3

export function countMessageLinks(message: string): number {
  return (message.match(/https?:\/\/|www\./gi) ?? []).length
}

export function messageHasLetters(message: string): boolean {
  return /\p{L}/u.test(message)
}

export type ContentReject = 'no_letters' | 'too_many_links'

/** Conservative content checks so real parents are not blocked for ordinary messages. */
export function contactMessageRejected(message: string): ContentReject | null {
  if (!messageHasLetters(message)) return 'no_letters'
  if (countMessageLinks(message) > MAX_MESSAGE_LINKS) return 'too_many_links'
  return null
}
