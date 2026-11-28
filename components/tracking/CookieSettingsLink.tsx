'use client'
import { resetConsent } from '@/lib/consent'

/** Footer / cookie-policy link that re-opens the cookie banner so a choice can be changed. */
export default function CookieSettingsLink({ className, children = 'Cookie settings' }: { className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" onClick={resetConsent} className={className}>
      {children}
    </button>
  )
}
