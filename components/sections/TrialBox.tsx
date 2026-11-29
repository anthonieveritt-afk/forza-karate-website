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

const fieldCls =
  'w-full h-8 px-2.5 rounded-lg border-0 bg-white text-[#111111] text-xs placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-white/90'
const labelCls = 'block text-[11px] font-medium text-white mb-0.5'

function TrialLeadForm() {
  const { href, cta } = TRIAL_BOX_COPY
  return (
    <form action={href} method="get" className="space-y-2.5" data-testid="trial-box-form">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label htmlFor="trial-box-name" className={labelCls}>
            Name <span className="text-white/80">*</span>
          </label>
          <input
            id="trial-box-name"
            name="parentName"
            type="text"
            required
            autoComplete="name"
            placeholder="Your name"
            className={fieldCls}
          />
        </div>
        <div>
          <label htmlFor="trial-box-age" className={labelCls}>
            Age <span className="text-white/80">*</span>
          </label>
          <input
            id="trial-box-age"
            name="age"
            type="number"
            required
            min={3}
            max={99}
            inputMode="numeric"
            placeholder="e.g. 7"
            className={fieldCls}
          />
        </div>
        <div className="col-span-2">
          <label htmlFor="trial-box-email" className={labelCls}>
            Email <span className="text-white/80">*</span>
          </label>
          <input
            id="trial-box-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className={fieldCls}
          />
        </div>
        <div className="col-span-2">
          <label htmlFor="trial-box-club" className={labelCls}>
            Club <span className="text-white/80">*</span>
          </label>
          <select id="trial-box-club" name="preferredDojo" required defaultValue="" className={fieldCls}>
            <option value="" disabled>
              Select club
            </option>
            <option value="rayleigh">Rayleigh</option>
            <option value="upminster">Upminster</option>
            <option value="no-preference">No preference</option>
          </select>
        </div>
      </div>
      <Button
        type="submit"
        size="lg"
        className="w-full justify-center bg-white text-[#C41230] hover:bg-gray-50 border-0"
      >
        {cta}
      </Button>
    </form>
  )
}

function BoxCard({ className, showLogo = false }: { className?: string; showLogo?: boolean }) {
  const { heading, line } = TRIAL_BOX_COPY
  return (
    <div
      className={cn('bg-[#C41230] text-white rounded-2xl p-5 md:p-6 shadow-lg', className)}
      data-testid="trial-box"
    >
      {showLogo && (
        <div className="flex justify-center mb-3">
          {/* Exact header logo, original colours, on a white badge so it stays visible on the red box. */}
          <div className="bg-white rounded-xl px-3 py-1.5">
            <Image
              src="/forza-logo.webp"
              alt="Forza Karate Club"
              width={200}
              height={80}
              className="h-7 md:h-8 w-auto"
            />
          </div>
        </div>
      )}
      <h2 className="text-xl md:text-2xl font-bold leading-tight tracking-tight mb-1.5">
        {heading}
      </h2>
      <p className="text-xs md:text-sm text-white/95 leading-relaxed text-pretty mb-3">{line}</p>
      <TrialLeadForm />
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
