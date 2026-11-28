// Profile photo helpers for the members portal. Pure functions (unit tested).
// Photos live in Forza Club Honbu: a private portal photo (with the member's / parent's recorded consent),
// or the photo saved on the Forza Office members page. Nothing here is public: images are only ever
// served through /members/photo, which needs the members login cookie.

export const PHOTO_EDGE_PX = 512
export const PHOTO_JPEG_QUALITY = 0.85
/** Largest file we will try to read in the browser before shrinking it. */
export const PHOTO_MAX_INPUT_BYTES = 15 * 1024 * 1024
/** Club Honbu rejects anything over 400 KB after shrinking; the 512px JPEG is normally ~40-80 KB. */
export const PHOTO_MAX_UPLOAD_BYTES = 400 * 1024
export const PHOTO_ACCEPT = 'image/jpeg,image/png,image/webp'

const OK_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export type PhotoFileCheck = { ok: true } | { ok: false; error: string }

/** Type + size check on the file the member picked (before we shrink it). */
export function checkPhotoFile(file: { type: string; size: number }): PhotoFileCheck {
  if (!OK_TYPES.includes((file.type || '').toLowerCase())) {
    return { ok: false, error: 'Please choose a JPG, PNG or WebP photo.' }
  }
  if (file.size <= 0) return { ok: false, error: 'That file looks empty. Please choose another photo.' }
  if (file.size > PHOTO_MAX_INPUT_BYTES) return { ok: false, error: 'That photo is over 15 MB. Please choose a smaller one.' }
  return { ok: true }
}

/** Largest centred square inside w x h, as source rectangle for drawImage. */
export function squareCrop(w: number, h: number): { sx: number; sy: number; size: number } {
  const size = Math.max(0, Math.min(w, h))
  return { sx: Math.floor((w - size) / 2), sy: Math.floor((h - size) / 2), size }
}

export function initialsOf(firstName?: string | null, surname?: string | null): string {
  const f = (firstName ?? '').trim().charAt(0)
  const s = (surname ?? '').trim().charAt(0)
  return (f + s).toUpperCase() || '?'
}

/** Body checks for PUT /members/photo before it is passed on to Club Honbu. */
export function validatePhotoUpload(body: unknown): { ok: true; imageBase64: string } | { ok: false; error: string } {
  const b = (body ?? {}) as { imageBase64?: unknown; consent?: unknown }
  if (b.consent !== true) return { ok: false, error: 'Please tick the box to confirm you are happy for the club to keep this photo.' }
  if (typeof b.imageBase64 !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(b.imageBase64)) {
    return { ok: false, error: 'That photo could not be read. Please try another.' }
  }
  // base64 is 4 chars per 3 bytes
  if (Math.floor((b.imageBase64.length * 3) / 4) > PHOTO_MAX_UPLOAD_BYTES) {
    return { ok: false, error: 'That photo is still too big after shrinking. Please try another.' }
  }
  return { ok: true, imageBase64: b.imageBase64 }
}

export type PhotoStatus = {
  /** 'student' = 18+ adds their own; 'parent_guardian' = under 18, a parent/guardian adds it. */
  role: 'student' | 'parent_guardian'
  consentText: string
  /** The member (or their parent) added a private photo on the website / portal. */
  hasPortalPhoto: boolean
  /** A photo is saved on the Forza Office members page. */
  hasOfficePhoto: boolean
  /** Cache-buster for the image URL. */
  version: string
}

/** Reads Club Honbu's GET /portal/photo/consent. Returns null if the reply is not the shape we expect. */
export function parsePhotoStatus(d: unknown): PhotoStatus | null {
  const o = d as {
    role?: unknown; consentText?: unknown; officePhoto?: unknown
    photo?: { uploadedAt?: unknown } | null
  } | null
  if (!o || typeof o !== 'object') return null
  const role = o.role === 'student' || o.role === 'parent_guardian' ? o.role : null
  if (!role || typeof o.consentText !== 'string') return null
  const hasPortalPhoto = !!o.photo
  const hasOfficePhoto = o.officePhoto === true
  const up = o.photo && typeof o.photo.uploadedAt === 'string' ? o.photo.uploadedAt : ''
  return { role, consentText: o.consentText, hasPortalPhoto, hasOfficePhoto, version: hasPortalPhoto ? up : hasOfficePhoto ? 'office' : '' }
}

export function hasAnyPhoto(s: PhotoStatus | null): boolean {
  return !!s && (s.hasPortalPhoto || s.hasOfficePhoto)
}
