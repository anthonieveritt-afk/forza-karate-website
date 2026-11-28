'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  PHOTO_ACCEPT,
  PHOTO_EDGE_PX,
  PHOTO_JPEG_QUALITY,
  checkPhotoFile,
  initialsOf,
  squareCrop,
  type PhotoStatus,
} from '@/lib/members/photo'

/** Shrink to a square 512px JPEG in the browser. Re-encoding also drops EXIF/GPS data. Returns base64 (no prefix). */
async function toSquareJpegBase64(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    await img.decode()
    const { sx, sy, size } = squareCrop(img.naturalWidth, img.naturalHeight)
    if (!size) throw new Error('empty')
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = PHOTO_EDGE_PX
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('no canvas')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, PHOTO_EDGE_PX, PHOTO_EDGE_PX)
    ctx.drawImage(img, sx, sy, size, size, 0, 0, PHOTO_EDGE_PX, PHOTO_EDGE_PX)
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', PHOTO_JPEG_QUALITY))
    if (!blob) throw new Error('encode')
    const bytes = new Uint8Array(await blob.arrayBuffer())
    let bin = ''
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
    return btoa(bin)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export default function ProfilePhoto({
  firstName,
  surname,
  status,
}: {
  firstName: string
  surname: string
  /** null = Club Honbu did not answer: show initials only, no upload (it could not be saved anyway). */
  status: PhotoStatus | null
}) {
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [open, setOpen] = useState(false)
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [broken, setBroken] = useState(false)
  const [version, setVersion] = useState(status?.version ?? '')

  const hasPhoto = !!status && (status.hasPortalPhoto || status.hasOfficePhoto) && !broken
  const isChild = status?.role === 'parent_guardian'
  const initials = initialsOf(firstName, surname)

  async function onFile(file: File) {
    setMsg(null)
    const check = checkPhotoFile(file)
    if (!check.ok) return setMsg(check.error)
    setBusy(true)
    try {
      let imageBase64: string
      try {
        imageBase64 = await toSquareJpegBase64(file)
      } catch {
        throw new Error("This browser couldn't open that photo. Please try a JPG, PNG or WebP.")
      }
      const r = await fetch('/members/photo', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64, consent: true }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(typeof d?.error === 'string' ? d.error : 'Could not save the photo.')
      setBroken(false)
      setVersion(String(Date.now()))
      setOpen(false)
      setConsent(false)
      router.refresh()
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Could not save the photo.')
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function remove() {
    if (!window.confirm('Remove this photo? This also withdraws your consent for the club to keep it.')) return
    setBusy(true)
    try {
      const r = await fetch('/members/photo', { method: 'DELETE' })
      if (!r.ok) throw new Error()
      setVersion(String(Date.now()))
      setBroken(false)
      router.refresh()
    } catch {
      setMsg('Could not remove the photo. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col items-center gap-2 shrink-0" data-testid="profile-photo">
      <div className="relative">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden bg-[#111111] border-4 border-white shadow-lg ring-1 ring-black/10 flex items-center justify-center">
          {hasPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/members/photo?v=${encodeURIComponent(version)}`}
              alt={`Profile photo of ${firstName} ${surname}`}
              className="w-full h-full object-cover"
              onError={() => setBroken(true)}
            />
          ) : (
            <span aria-hidden className="text-3xl sm:text-4xl font-bold text-white tracking-wide">{initials}</span>
          )}
        </div>
        {status && (
          <button
            type="button"
            onClick={() => { setMsg(null); setOpen(true) }}
            aria-label={hasPhoto ? 'Change photo' : 'Add a photo'}
            className="absolute -bottom-1 -right-1 w-9 h-9 rounded-full bg-[#dc2626] text-white shadow-md flex items-center justify-center hover:bg-[#b91c1c] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#dc2626]/60"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </button>
        )}
      </div>

      {status && (
        <div className="flex items-center gap-3 text-xs font-semibold">
          <button type="button" onClick={() => { setMsg(null); setOpen(true) }} className="text-[#dc2626] hover:underline min-h-[32px]">
            {hasPhoto ? 'Change photo' : 'Add a photo'}
          </button>
          {status.hasPortalPhoto && !broken && (
            <button type="button" onClick={remove} disabled={busy} className="text-gray-500 hover:text-[#dc2626] hover:underline min-h-[32px] disabled:opacity-50">
              Remove
            </button>
          )}
        </div>
      )}

      {open && status && (
        <div
          className="fixed inset-0 z-[70] bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-photo-title"
          onClick={() => !busy && setOpen(false)}
        >
          <div className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <h3 id="profile-photo-title" className="text-xl font-bold text-[#111111]">
              {hasPhoto ? 'Change photo' : 'Add a photo'}{isChild ? ` for ${firstName}` : ''}
            </h3>
            <p className="text-sm text-gray-600">
              {isChild
                ? `${firstName} is under 18, so only a parent or guardian should add a photo. A clear head-and-shoulders photo works best.`
                : 'A clear head-and-shoulders photo works best.'}{' '}
              Photos are private to the club portal. They are never shown publicly.
            </p>
            <label className="flex gap-3 items-start text-sm text-gray-700 bg-[#fafaf9] rounded-xl p-3 border border-black/10">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-4 w-4 accent-[#dc2626]" />
              <span>{status.consentText}</span>
            </label>
            {msg && <p role="alert" className="text-sm text-[#dc2626]">{msg}</p>}
            <input
              ref={fileRef}
              type="file"
              accept={PHOTO_ACCEPT}
              className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void onFile(f) }}
            />
            <div className="flex justify-end gap-2">
              <button type="button" disabled={busy} onClick={() => setOpen(false)} className="px-4 min-h-[44px] text-sm rounded-xl border border-black/15 text-gray-700 hover:bg-[#fafaf9] disabled:opacity-50">
                Cancel
              </button>
              <button
                type="button"
                disabled={!consent || busy}
                onClick={() => fileRef.current?.click()}
                className="px-4 min-h-[44px] text-sm font-semibold rounded-xl bg-[#dc2626] text-white hover:bg-[#b91c1c] disabled:opacity-40"
              >
                {busy ? 'Saving…' : 'Choose photo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
