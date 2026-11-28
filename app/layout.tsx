import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import LogoTicker from '@/components/layout/LogoTicker'
import MusicPlayer from '@/components/layout/MusicPlayer'
import HideOnVotePoster from '@/components/layout/HideOnVotePoster'
import { CartProvider } from '@/lib/cart-context'
import { SITE_URL, orgSchema } from '@/lib/seo'
import ConsentGatedTracking from '@/components/tracking/ConsentGatedTracking'
import CookieBanner from '@/components/tracking/CookieBanner'


// Inter is self-hosted by next/font (files served from this site at build time). Nothing is loaded from fonts.googleapis.com.
const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-inter',
})

// The site is light-only. 'light only' (the 'only' keyword) is required to opt out of
// Safari 27.3 Adaptive Dark Mode and Chromium Auto Dark, which otherwise invert
// luminance (white belts go black, brown goes peach, black belts go white).
// Plain 'light' is not an opt-out — those browsers still auto-darken the page.
export const viewport: Viewport = {
  // Next.js types ColorSchemeEnum as 'only light'; 'light only' is the same CSS value
  // (Apple's documented Adaptive Dark Mode opt-out) and is what we emit in the meta tag.
  colorScheme: 'light only' as 'only light',
  themeColor: '#ffffff',
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Karate Classes in Rayleigh & Upminster, Essex | Forza Karate Club',
    template: '%s | Forza Karate Club',
  },
  description:
    'Traditional Wado Ryu karate for all ages. Two dojos across Essex — Rayleigh and Upminster. Come and try it out — book a £10 trial class today.',
  keywords: ['karate', 'karate classes', 'karate for kids', 'kids karate', 'martial arts', 'Rayleigh', 'Upminster', 'Essex', 'Hockley', 'Hornchurch', 'FKA', 'Wado Ryu', 'children karate', 'kids martial arts', 'adult karate'],
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/fkc-favicon-32.png', type: 'image/png', sizes: '32x32' },
      { url: '/fkc-favicon-192.png', type: 'image/png', sizes: '192x192' },
      { url: '/fkc-favicon-512.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [{ url: '/fkc-favicon-180.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Karate Classes in Rayleigh & Upminster, Essex | Forza Karate Club',
    description: 'Karate for kids and adults in Rayleigh and Upminster, Essex. Beginners welcome from age 4. Book a £10 trial class.',
    siteName: 'Forza Karate Club',
    locale: 'en_GB',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en-GB" className={inter.variable} style={{ colorScheme: 'light only' }}>
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-[#111111] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:outline-none focus:ring-2 focus:ring-[#dc2626]"
        >
          Skip to main content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
        <CartProvider>
          <HideOnVotePoster>
            <Navbar />
          </HideOnVotePoster>
          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">{children}</main>
          <HideOnVotePoster>
            <LogoTicker />
            <Footer />
            <MusicPlayer />
          </HideOnVotePoster>
        </CartProvider>
        <ConsentGatedTracking />
        <CookieBanner />
      </body>
    </html>
  )
}
