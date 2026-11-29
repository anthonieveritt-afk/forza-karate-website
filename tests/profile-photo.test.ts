import { describe, it, expect } from 'vitest'
import { checkPhotoFile, squareCrop, initialsOf, validatePhotoUpload, parsePhotoStatus, hasAnyPhoto, PHOTO_MAX_UPLOAD_BYTES } from '@/lib/members/photo'

describe('checkPhotoFile', () => {
  it('accepts jpg/png/webp', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) expect(checkPhotoFile({ type, size: 1000 }).ok).toBe(true)
  })
  it('rejects other types, empty and huge files', () => {
    expect(checkPhotoFile({ type: 'image/gif', size: 1000 }).ok).toBe(false)
    expect(checkPhotoFile({ type: 'application/pdf', size: 1000 }).ok).toBe(false)
    expect(checkPhotoFile({ type: 'image/svg+xml', size: 1000 }).ok).toBe(false)
    expect(checkPhotoFile({ type: 'image/jpeg', size: 0 }).ok).toBe(false)
    expect(checkPhotoFile({ type: 'image/jpeg', size: 16 * 1024 * 1024 }).ok).toBe(false)
  })
})

describe('squareCrop', () => {
  it('centres the square on landscape and portrait photos', () => {
    expect(squareCrop(3000, 2000)).toEqual({ sx: 500, sy: 0, size: 2000 })
    expect(squareCrop(2000, 3000)).toEqual({ sx: 0, sy: 500, size: 2000 })
    expect(squareCrop(0, 0).size).toBe(0)
  })
})

describe('initialsOf', () => {
  it('uses first letters, upper-cased', () => {
    expect(initialsOf('leo', 'mockett')).toBe('LM')
    expect(initialsOf(' ', null)).toBe('?')
  })
})

describe('validatePhotoUpload', () => {
  const ok = Buffer.from('x'.repeat(500)).toString('base64')
  it('needs consent and valid base64', () => {
    expect(validatePhotoUpload({ imageBase64: ok, consent: true }).ok).toBe(true)
    expect(validatePhotoUpload({ imageBase64: ok }).ok).toBe(false)
    expect(validatePhotoUpload({ imageBase64: ok, consent: 'yes' }).ok).toBe(false)
    expect(validatePhotoUpload({ imageBase64: 'data:image/jpeg;base64,' + ok, consent: true }).ok).toBe(false)
    expect(validatePhotoUpload({ imageBase64: '<script>', consent: true }).ok).toBe(false)
    expect(validatePhotoUpload(null).ok).toBe(false)
  })
  it('caps the size', () => {
    const big = Buffer.alloc(PHOTO_MAX_UPLOAD_BYTES + 10, 1).toString('base64')
    expect(validatePhotoUpload({ imageBase64: big, consent: true }).ok).toBe(false)
  })
})

describe('parsePhotoStatus', () => {
  const text = 'I agree'
  it('reads portal and office photos', () => {
    const portal = parsePhotoStatus({ role: 'student', consentText: text, photo: { uploadedAt: '2026-11-28T10:00:00Z' }, officePhoto: false })!
    expect(portal.hasPortalPhoto).toBe(true)
    expect(portal.version).toBe('2026-11-28T10:00:00Z')
    const office = parsePhotoStatus({ role: 'parent_guardian', consentText: text, photo: null, officePhoto: true })!
    expect(office.hasPortalPhoto).toBe(false)
    expect(office.hasOfficePhoto).toBe(true)
    expect(hasAnyPhoto(office)).toBe(true)
  })
  it('treats an older Club Honbu (no officePhoto field) as no Office photo, and rejects junk', () => {
    const s = parsePhotoStatus({ role: 'student', consentText: text, photo: null })!
    expect(hasAnyPhoto(s)).toBe(false)
    expect(parsePhotoStatus(null)).toBeNull()
    expect(parsePhotoStatus({ role: 'admin', consentText: text })).toBeNull()
    expect(hasAnyPhoto(null)).toBe(false)
  })
})
