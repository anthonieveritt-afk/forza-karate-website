import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { MEMBERS_COOKIE } from '@/lib/members/session'
import { validatePhotoUpload } from '@/lib/members/photo'

// Profile photo of the logged-in profile (the member, or a child profile they switched to).
// Lives under /members so the Path=/members session cookie is sent. Club Honbu does the real checks:
// it only ever reads/writes the profile in the session token, which it re-validated against the family
// login at "Viewing" switch time, so a member can only ever touch their own or their linked children's photo.
// Nothing is public: the browser gets the image only from here, only with the login cookie, never cached.

const HONBU_API = (process.env.NEXT_PUBLIC_CLUB_HONBU_API ?? 'https://forza-club-honbu-production.up.railway.app/api').replace(/\/$/, '')

const PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' }

async function token() {
  return (await cookies()).get(MEMBERS_COOKIE)?.value
}

function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return true // same-origin fetches from older browsers may omit it; the cookie is SameSite=Lax
  try {
    return new URL(origin).host === req.nextUrl.host
  } catch {
    return false
  }
}

export async function GET() {
  const t = await token()
  if (!t) return NextResponse.json({ error: 'Please log in to the members area.' }, { status: 401, headers: PRIVATE_HEADERS })
  try {
    const r = await fetch(`${HONBU_API}/portal/photo/display`, {
      headers: { Authorization: `Bearer ${t}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(15000),
    })
    const type = r.headers.get('content-type') || ''
    if (!r.ok || !/^image\/(jpeg|png|webp)/i.test(type)) {
      return new NextResponse(null, { status: r.status === 401 ? 401 : 404, headers: PRIVATE_HEADERS })
    }
    return new NextResponse(await r.arrayBuffer(), {
      status: 200,
      headers: { ...PRIVATE_HEADERS, 'Content-Type': type, 'Content-Disposition': 'inline; filename="profile-photo.jpg"' },
    })
  } catch {
    return new NextResponse(null, { status: 503, headers: PRIVATE_HEADERS })
  }
}

export async function PUT(req: NextRequest) {
  const t = await token()
  if (!t) return NextResponse.json({ error: 'Please log in to the members area.' }, { status: 401 })
  if (!sameOrigin(req) || !(req.headers.get('content-type') || '').includes('application/json')) {
    return NextResponse.json({ error: 'Bad request.' }, { status: 400 })
  }
  const body = await req.json().catch(() => null)
  const v = validatePhotoUpload(body)
  if (!v.ok) return NextResponse.json({ error: v.error }, { status: 400 })
  try {
    const r = await fetch(`${HONBU_API}/portal/photo`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${t}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: v.imageBase64, consent: true }),
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    })
    const d = await r.json().catch(() => ({}))
    if (!r.ok) return NextResponse.json({ error: typeof d?.error === 'string' ? d.error : 'Could not save the photo.' }, { status: r.status === 401 ? 401 : 400 })
    return NextResponse.json({ success: true }, { headers: PRIVATE_HEADERS })
  } catch {
    return NextResponse.json({ error: 'Could not reach the club system. Please try again.' }, { status: 503 })
  }
}

// Remove the photo that was added on the website / portal. This withdraws the consent too.
// (A photo saved on the Forza Office members page is managed by the club in Forza Office and is not touched.)
export async function DELETE(req: NextRequest) {
  const t = await token()
  if (!t) return NextResponse.json({ error: 'Please log in to the members area.' }, { status: 401 })
  if (!sameOrigin(req)) return NextResponse.json({ error: 'Bad request.' }, { status: 400 })
  try {
    const r = await fetch(`${HONBU_API}/portal/photo`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${t}` },
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (!r.ok) return NextResponse.json({ error: 'Could not remove the photo.' }, { status: r.status === 401 ? 401 : 400 })
    return NextResponse.json({ success: true }, { headers: PRIVATE_HEADERS })
  } catch {
    return NextResponse.json({ error: 'Could not reach the club system. Please try again.' }, { status: 503 })
  }
}
