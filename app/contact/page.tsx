import type { Metadata } from 'next'
import { pageMeta } from '@/lib/seo'
import ContactForm from '@/components/forms/ContactForm'
import SecretaryBot from '@/components/SecretaryBot'
import { contactFormSecret, issueContactToken } from '@/lib/contact-guard'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = pageMeta({
  path: '/contact',
  title: 'Contact Forza Karate Club, Rayleigh & Upminster',
  description: 'Get in touch with Forza Karate Club about karate classes for kids and adults in Rayleigh and Upminster, Essex.',
})

export default function ContactPage() {
  const secret = contactFormSecret()
  const formToken = secret ? issueContactToken(secret) : ''

  return (
    <div className="bg-white min-h-screen">
      <section className="pt-20 pb-16 px-4 sm:px-6 lg:px-8 border-b border-black/5">
        <div className="max-w-3xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="w-8 h-0.5 bg-[#dc2626]" />
            <span className="text-sm font-medium text-[#dc2626] uppercase tracking-wider">Contact</span>
            <div className="w-8 h-0.5 bg-[#dc2626]" />
          </div>
          <h1 className="text-5xl font-bold text-[#111111] mb-4">Get in touch</h1>
          <p className="text-xl text-gray-500">
            Send us a message and we&apos;ll get back to you. You can also chat with Sempai, our
            virtual assistant, using the bubble in the corner.
          </p>
        </div>
      </section>

      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl mx-auto">
          <ContactForm formToken={formToken} />
        </div>
      </section>

      <SecretaryBot />
    </div>
  )
}
