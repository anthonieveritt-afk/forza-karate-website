// Cookie / tracking consent. One choice covers every non-essential service (Meta Pixel + Vercel Analytics).
// Stored in this browser only (localStorage), so the choice is remembered without setting a cookie.
export const CONSENT_KEY = 'fk_cookie_consent'
export const CONSENT_EVENT = 'fk-consent-change'
/** 'unknown' = server render / not read yet. 'unset' = visitor has not chosen. */
export type ConsentState = 'unknown' | 'unset' | 'accepted' | 'rejected'

export function parseConsent(raw: string | null): Exclude<ConsentState, 'unknown'> {
  if (!raw) return 'unset'
  try {
    const v = JSON.parse(raw) as { v?: number; choice?: string }
    if (v?.v === 1 && v.choice === 'accepted') return 'accepted'
    if (v?.v === 1 && v.choice === 'rejected') return 'rejected'
  } catch { /* fall through */ }
  return 'unset'
}

export function readConsent(): Exclude<ConsentState, 'unknown'> {
  try { return parseConsent(localStorage.getItem(CONSENT_KEY)) } catch { return 'unset' }
}

export function subscribeConsent(cb: () => void) {
  window.addEventListener(CONSENT_EVENT, cb)
  window.addEventListener('storage', cb)
  return () => { window.removeEventListener(CONSENT_EVENT, cb); window.removeEventListener('storage', cb) }
}

/** Save the visitor's choice. Withdrawing consent reloads the page so already-loaded tracking scripts are dropped. */
export function setConsent(choice: 'accepted' | 'rejected') {
  const before = readConsent()
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify({ v: 1, choice, at: new Date().toISOString() })) } catch { /* private mode: choice lasts this page only */ }
  window.dispatchEvent(new Event(CONSENT_EVENT))
  if (choice === 'rejected' && before === 'accepted') window.location.reload()
}

/** Clear the choice so the banner shows again ("Cookie settings" link in the footer). */
export function resetConsent() {
  const before = readConsent()
  try { localStorage.removeItem(CONSENT_KEY) } catch { /* ignore */ }
  window.dispatchEvent(new Event(CONSENT_EVENT))
  // Reload so any tracking scripts loaded after an earlier Accept are dropped until a new choice is made.
  if (before === 'accepted') window.location.reload()
}
