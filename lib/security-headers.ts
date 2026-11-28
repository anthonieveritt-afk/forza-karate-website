// Security headers sent on every page (next.config.ts headers()).
//
// The CSP has to allow everything the site really uses: Stripe, GoCardless, Google Maps embeds, YouTube embeds,
// Google Fonts, the Meta Pixel (only loads after cookie consent), Vercel Analytics (same), and Forza Club Honbu
// (Railway API and the Cloudflare R2 photo host). script-src keeps 'unsafe-inline' because Next.js writes inline
// bootstrap scripts and a per-request nonce would force every page to render dynamically (no CDN caching).

const FACEBOOK = 'https://connect.facebook.net https://www.facebook.com https://*.facebook.com'
const GOCARDLESS = 'https://pay.gocardless.com https://*.gocardless.com'
const STRIPE = 'https://js.stripe.com https://checkout.stripe.com https://hooks.stripe.com https://*.stripe.com'
const VERCEL = 'https://va.vercel-scripts.com https://vercel.live'
const HONBU = 'https://*.up.railway.app https://office.forzakarate.co.uk'

export const CSP_DIRECTIVES: Record<string, string> = {
  'default-src': "'self'",
  'script-src': `'self' 'unsafe-inline' ${FACEBOOK} ${VERCEL} ${GOCARDLESS} ${STRIPE}`,
  'style-src': "'self' 'unsafe-inline' https://fonts.googleapis.com",
  'font-src': "'self' data: https://fonts.gstatic.com",
  'img-src': "'self' data: blob: https:",
  'media-src': "'self' blob: https:",
  'connect-src': `'self' ${HONBU} https://*.forzakarate.co.uk ${FACEBOOK} ${VERCEL} ${GOCARDLESS} ${STRIPE} https://*.r2.dev https://vitals.vercel-insights.com`,
  'frame-src': `'self' https://maps.google.com https://www.google.com https://www.youtube.com https://www.youtube-nocookie.com ${FACEBOOK} ${GOCARDLESS} ${STRIPE}`,
  'frame-ancestors': "'self'",
  'object-src': "'none'",
  'base-uri': "'self'",
}

export const CONTENT_SECURITY_POLICY = Object.entries(CSP_DIRECTIVES)
  .map(([k, v]) => `${k} ${v}`)
  .join('; ')

export const PERMISSIONS_POLICY = 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=(), browsing-topics=()'

export const SECURITY_HEADERS = [
  { key: 'Content-Security-Policy', value: CONTENT_SECURITY_POLICY },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: PERMISSIONS_POLICY },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
]
