import { readFileSync } from 'fs'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  contactMessageRejected,
  countMessageLinks,
  issueContactToken,
  MAX_MESSAGE_LINKS,
  MAX_TOKEN_AGE_MS,
  MIN_FILL_MS,
} from '@/lib/contact-guard'

const SECRET = 'test-secret-not-for-production'

const sendEmail = vi.fn(async () => ({ ok: true }))

vi.mock('@/lib/email', () => ({
  emailConfigured: () => true,
  envAddresses: () => ['hello@example.com'],
  esc: (s: string) => s,
  oneLine: (s: string, max = 120) => s.replace(/[\r\n]+/g, ' ').trim().slice(0, max),
  sendEmail: (...args: unknown[]) => sendEmail(...args),
}))

const valid = {
  name: 'Sam Parent',
  email: 'sam.parent@example.com',
  phone: '01268 000000',
  message: 'Hello, I would like to ask about classes for my child in Rayleigh.',
}

describe('contact message content checks', () => {
  it('allows an ordinary parent message, including one or two links', () => {
    expect(contactMessageRejected('Hi, can I book a trial class for my son next week?')).toBeNull()
    expect(
      contactMessageRejected(
        'Here is the school site https://example-school.co.uk and our map https://maps.google.com/?q=rayleigh',
      ),
    ).toBeNull()
    expect(countMessageLinks('see www.example.com and http://a.test and https://b.test')).toBe(3)
    expect(MAX_MESSAGE_LINKS).toBe(3)
  })

  it('rejects a message with no letters', () => {
    expect(contactMessageRejected('!!!!!!!!!!')).toBe('no_letters')
    expect(contactMessageRejected('12345 67890')).toBe('no_letters')
  })

  it('rejects a message with four or more links', () => {
    const message = [
      'Buy now https://spam.example/1',
      'https://spam.example/2',
      'www.spam.example/3',
      'http://spam.example/4',
    ].join(' ')
    expect(contactMessageRejected(message)).toBe('too_many_links')
  })
})

describe('sendContactMessage', () => {
  const prevSecret = process.env.CLUB_HONBU_WEBHOOK_SECRET
  const prevCron = process.env.CRON_SECRET

  beforeEach(() => {
    sendEmail.mockClear()
    process.env.CLUB_HONBU_WEBHOOK_SECRET = SECRET
    delete process.env.CRON_SECRET
  })

  afterEach(() => {
    if (prevSecret === undefined) delete process.env.CLUB_HONBU_WEBHOOK_SECRET
    else process.env.CLUB_HONBU_WEBHOOK_SECRET = prevSecret
    if (prevCron === undefined) delete process.env.CRON_SECRET
    else process.env.CRON_SECRET = prevCron
  })

  it('sends a real submit after the minimum fill time', async () => {
    const { sendContactMessage } = await import('@/app/actions/contact')
    const issuedAt = Date.now() - MIN_FILL_MS
    const result = await sendContactMessage({
      ...valid,
      website: '',
      formToken: issueContactToken(SECRET, issuedAt),
    })
    expect(result).toEqual({ success: true })
    expect(sendEmail).toHaveBeenCalledTimes(1)
    const mail = sendEmail.mock.calls[0][0] as { subject: string; replyTo: string; to: string[] }
    expect(mail.subject).toBe('Website enquiry from Sam Parent')
    expect(mail.replyTo).toBe('sam.parent@example.com')
    expect(mail.to).toEqual(['hello@example.com'])
  })

  it('returns fake success and does not send when the honeypot is filled', async () => {
    const { sendContactMessage } = await import('@/app/actions/contact')
    const issuedAt = Date.now() - MIN_FILL_MS
    const result = await sendContactMessage({
      ...valid,
      website: 'http://spam.example',
      formToken: issueContactToken(SECRET, issuedAt),
    })
    expect(result).toEqual({ success: true })
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('returns fake success and does not send when the form is filled too fast', async () => {
    const { sendContactMessage } = await import('@/app/actions/contact')
    const result = await sendContactMessage({
      ...valid,
      website: '',
      formToken: issueContactToken(SECRET, Date.now()),
    })
    expect(result).toEqual({ success: true })
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('returns fake success and does not send a forged timing token', async () => {
    const { sendContactMessage } = await import('@/app/actions/contact')
    const issuedAt = Date.now() - MIN_FILL_MS
    const token = issueContactToken(SECRET, issuedAt)
    const result = await sendContactMessage({
      ...valid,
      website: '',
      formToken: token + 'x',
    })
    expect(result).toEqual({ success: true })
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('asks a stale tab to refresh rather than sending', async () => {
    const { sendContactMessage } = await import('@/app/actions/contact')
    const issuedAt = Date.now() - MAX_TOKEN_AGE_MS - 1000
    const result = await sendContactMessage({
      ...valid,
      website: '',
      formToken: issueContactToken(SECRET, issuedAt),
    })
    expect(result).toEqual({ success: false, error: 'Please refresh the page and try again.' })
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('does not send a message with no letters', async () => {
    const { sendContactMessage } = await import('@/app/actions/contact')
    const issuedAt = Date.now() - MIN_FILL_MS
    const result = await sendContactMessage({
      ...valid,
      message: '1234567890 !!!!!',
      website: '',
      formToken: issueContactToken(SECRET, issuedAt),
    })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error).toMatch(/own words/)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('does not send a message with too many links', async () => {
    const { sendContactMessage } = await import('@/app/actions/contact')
    const issuedAt = Date.now() - MIN_FILL_MS
    const result = await sendContactMessage({
      ...valid,
      message: 'See https://a.test https://b.test https://c.test https://d.test for details please',
      website: '',
      formToken: issueContactToken(SECRET, issuedAt),
    })
    expect(result.success).toBe(false)
    if (!result.success) expect(result.error).toMatch(/fewer links/)
    expect(sendEmail).not.toHaveBeenCalled()
  })

  it('still sends when no signing secret is configured, if the honeypot is empty', async () => {
    delete process.env.CLUB_HONBU_WEBHOOK_SECRET
    delete process.env.CRON_SECRET
    const { sendContactMessage } = await import('@/app/actions/contact')
    const result = await sendContactMessage({ ...valid, website: '', formToken: '' })
    expect(result).toEqual({ success: true })
    expect(sendEmail).toHaveBeenCalledTimes(1)
  })
})

describe('contact form markup', () => {
  it('keeps an off-screen honeypot and a hidden server-issued token field', () => {
    const src = readFileSync('components/forms/ContactForm.tsx', 'utf8')
    expect(src).toMatch(/aria-hidden="true"/)
    expect(src).toMatch(/tabIndex=\{-1\}/)
    expect(src).toMatch(/autoComplete="off"/)
    expect(src).toMatch(/name="website"/)
    expect(src).toMatch(/left-\[-10000px\]/)
    expect(src).toMatch(/name="form_token"/)
    expect(src).toMatch(/type="hidden"/)
  })

  it('issues the timing token on the contact page and opts out of static caching', () => {
    const src = readFileSync('app/contact/page.tsx', 'utf8')
    expect(src).toMatch(/export const dynamic = 'force-dynamic'/)
    expect(src).toMatch(/issueContactToken/)
    expect(src).toMatch(/formToken=\{formToken\}/)
  })
})
