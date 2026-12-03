import type { Metadata } from 'next'
import Link from 'next/link'
import { pageMeta } from '@/lib/seo'
import TrialClassForm from '@/components/forms/TrialClassForm'
import { CheckCircle } from 'lucide-react'
import { Suspense } from 'react'

export const metadata: Metadata = pageMeta({
  path: '/trial-class',
  title: 'Book a £10 Karate Trial Class in Rayleigh or Upminster',
  description: 'Book a £10 trial karate class for kids or adults at Forza Karate Club in Rayleigh or Upminster, Essex. No kit needed, beginners welcome.',
})

const perks = [
  'Trial class £10, paid securely online',
  'The £10 covers the trial only — it isn’t taken off membership',
  'If you join, membership starts the week after at the full monthly rate',
  'No kit or uniform needed',
  'No commitment required',
  'All ages welcome — 4 to adult',
  "You'll get the class day, time and venue in your confirmation email",
]

export default function TrialClassPage() {
  return (
    <div className="bg-white">
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-black/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-0.5 bg-[#dc2626]" />
            <span className="text-sm font-medium text-[#dc2626] uppercase tracking-wider">£10 Trial Class</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-[#111111] mb-4 leading-tight">
            Come and<br />try it out
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl">
            Book a £10 trial class and see what Forza is about. No kit, no commitment — come and try it out, then ask questions.
          </p>
          <p className="text-base text-gray-500 max-w-2xl mt-4">
            Questions before you book? Read the{' '}
            <Link href="/faq" className="text-[#dc2626] font-medium hover:underline">FAQ</Link>.
          </p>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14">
          {/* Perks */}
          <div className="lg:col-span-4">
            <h2 className="text-xl font-bold text-[#111111] mb-6">What to expect</h2>
            <ul className="space-y-4 mb-10">
              {perks.map((perk) => (
                <li key={perk} className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-[#dc2626] mt-0.5 flex-shrink-0" />
                  <span className="text-gray-600 text-sm">{perk}</span>
                </li>
              ))}
            </ul>

            <div className="p-6 rounded-2xl bg-[#fafaf9] border border-black/5">
              <h3 className="font-semibold text-[#111111] mb-2 text-sm">Two locations</h3>
              <p className="text-sm text-gray-500 mb-1">📍 Rayleigh, Essex</p>
              <p className="text-sm text-gray-500">📍 Upminster, East London</p>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-8 min-w-0">
            <div className="bg-white rounded-2xl border border-black/8 p-5 sm:p-8">
              <Suspense><TrialClassForm /></Suspense>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
