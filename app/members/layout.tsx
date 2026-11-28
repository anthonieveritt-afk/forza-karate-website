import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Forza Club Honbu',
  description: 'Forza Club Honbu login: the Forza Karate Club members portal.',
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
