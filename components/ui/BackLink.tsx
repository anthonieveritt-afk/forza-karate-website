import Link from 'next/link'

/** A visible "← Back to …" link for deep pages. */
export default function BackLink({ href, label, className = '' }: { href: string; label: string; className?: string }) {
  return (
    <Link
      href={href}
      data-testid="back-link"
      className={`inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#dc2626] transition-colors ${className}`}
    >
      <span aria-hidden>←</span> {label}
    </Link>
  )
}
