import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

export type TrialBoxVariant = 'a' | 'b'

export const TRIAL_BOX_COPY = {
  heading: 'Try a Karate Class',
  line: '£10 trial class. No kit needed. Children & adults welcome.',
  cta: 'Book a £10 trial class',
  href: '/trial-class',
} as const

function BoxCard({ className }: { className?: string }) {
  const { heading, line, cta, href } = TRIAL_BOX_COPY
  return (
    <div
      className={cn('bg-[#C41230] text-white rounded-2xl p-6 md:p-7 shadow-lg', className)}
      data-testid="trial-box"
    >
      <h2 className="text-2xl md:text-3xl font-bold leading-tight tracking-tight mb-3">
        {heading}
      </h2>
      <p className="text-sm md:text-base text-white/95 leading-relaxed text-pretty mb-6">{line}</p>
      <Button
        asChild
        size="lg"
        className="w-full justify-center bg-white text-[#C41230] hover:bg-gray-50 border-0"
      >
        <Link href={href}>{cta}</Link>
      </Button>
    </div>
  )
}

function Cutout({ className }: { className?: string }) {
  return (
    <Image
      src="/images/hero/trial-box-student-placeholder-ai.webp"
      alt="AI placeholder illustration of an adult karate student in a white gi, not a real club member"
      width={480}
      height={919}
      className={cn('pointer-events-none select-none', className)}
      draggable={false}
    />
  )
}

/** Option A: plain Forza-red trial box. Option B: AI placeholder cut-out holding the box. */
export default function TrialBox({ variant = 'a' }: { variant?: TrialBoxVariant }) {
  if (variant !== 'b') {
    return <BoxCard />
  }

  return (
    <div data-testid="trial-box-variant-b">
      {/* Mobile: figure under the hero, box overlaid at the hands, legs clipped. */}
      <div className="relative overflow-hidden md:hidden mx-auto w-[min(100%,22rem)]">
        <Cutout className="absolute top-0 left-0 w-full h-auto" />
        {/* 44% of figure height ≈ 84% of figure width (919/480 * 0.44). */}
        <div className="relative z-10 pt-[84%]">
          <BoxCard className="shadow-xl" />
        </div>
      </div>

      {/* Desktop: smaller figure so the head sits beside the hero, not above it.
          The box stays full column width, at hand height, and leftover legs are clipped. */}
      <div className="relative overflow-hidden hidden md:block">
        <Cutout className="absolute left-1/2 -translate-x-1/2 top-0 w-[15.5rem] lg:w-[17rem] h-auto max-w-none" />
        <div className="relative z-10 pt-48 lg:pt-52">
          <BoxCard className="shadow-xl" />
        </div>
      </div>
    </div>
  )
}
