import type { Metadata } from 'next'

// PREVIEW ONLY: hidden from search engines until parental consent is confirmed and Anthoni signs off.
export const metadata: Metadata = {
  title: 'Photo archive',
  description: 'Photos from Forza Karate Club.',
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
