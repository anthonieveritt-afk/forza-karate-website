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

/** Placement of the CSS box in the option B cut-out (percentages of the image). */
const CUTOUT = {
  src: '/images/hero/trial-box-student-placeholder-ai.webp',
  width: 700,
  height: 857,
  // Slightly above the measured hole top (88.874%) so the box tucks under the thumbs.
  top: 0.875,
  side: 0.0505,
} as const

function BoxCard({ className, showLogo = false }: { className?: string; showLogo?: boolean }) {
  const { heading, line, cta, href } = TRIAL_BOX_COPY
  return (
    <div
      className={cn('bg-[#C41230] text-white rounded-2xl p-6 md:p-7 shadow-lg', className)}
      data-testid="trial-box"
    >
      {showLogo && (
        <div className="flex justify-center mb-4">
          <Image
            src="/images/hero/forza-logo-white.webp"
            alt="Forza Karate"
            width={400}
            height={187}
            className="h-8 md:h-10 w-auto"
          />
        </div>
      )}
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

/** Option A: plain Forza-red trial box. Option B: AI placeholder cut-out holding the box. */
export default function TrialBox({ variant = 'a' }: { variant?: TrialBoxVariant }) {
  if (variant !== 'b') {
    return <BoxCard />
  }

  const spacerHeight = Math.round(CUTOUT.height * CUTOUT.top)

  return (
    <div className="relative" data-testid="trial-box-variant-b">
      {/* Spacer holds the head/torso height; the box sits in flow under the hands. */}
      <div style={{ aspectRatio: `${CUTOUT.width} / ${spacerHeight}` }} />
      <div className="relative z-10" style={{ marginLeft: `${CUTOUT.side * 100}%`, marginRight: `${CUTOUT.side * 100}%` }}>
        <BoxCard showLogo className="shadow-xl" />
      </div>
      {/* Cut-out sits on top so both hands overlap the front of the box. */}
      <Image
        src={CUTOUT.src}
        alt="AI placeholder illustration of a Forza karate student in a white gi, holding the trial box — not a real club member"
        width={CUTOUT.width}
        height={CUTOUT.height}
        className="absolute top-0 left-0 w-full h-auto z-20 pointer-events-none select-none"
        draggable={false}
      />
    </div>
  )
}
