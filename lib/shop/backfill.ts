// One-off: shop orders paid on the website before the Forza Office hand-off existed (Nov 2026).
// Used by scripts/backfill-shop-orders.ts. Reads Stripe only (retrieve + list line items); never writes to Stripe.
import type Stripe from 'stripe'
import { buildOfficeShopOrder, type OfficeShopOrder } from './office-order'

export const BACKFILL_SESSIONS: { id: string; expect: { name: string; pence: number; date: string }; notes: string }[] = [
  {
    id: 'cs_live_aggJxOcSHeWtGaHwXBFE9XEylIbwAp5D4T94rF5CfPLmLYfxpgZm8zqT13',
    expect: { name: 'Ashley Hray', pence: 6500, date: '2026-11-17' },
    notes:
      'POSSIBLE DUPLICATE: same email and same item (SMAI shin guards, Red M) as the 24/11/2026 order. ' +
      'Name typed as "Ashley Hray" and no address given. Check with the customer before sending two pairs; refund in Stripe if it was a mistake. ' +
      'Imported from Stripe (missed before the website → Forza Office link).',
  },
  {
    id: 'cs_live_agp99QONFRXix0Bgli77mJHvgKaoqAQWMFq7VIj2vxDKSiuSdG7uRj478f',
    expect: { name: 'Laura Watts', pence: 4000, date: '2026-11-18' },
    notes: 'Imported from Stripe (missed before the website → Forza Office link).',
  },
  {
    id: 'cs_live_ag48cydppSN7zuWv05pxc6AOT154b5FSQI9rWiVFfQYFDYaGbIbzqt0Fne',
    expect: { name: 'Ashley Gray', pence: 6500, date: '2026-11-24' },
    notes: 'Imported from Stripe (missed before the website → Forza Office link). See also the 17/11/2026 order from the same email — possible duplicate.',
  },
]

/** Anthoni's own £5 test purchase (16 Jun 2026) — never imported. */
export const EXCLUDED_SESSIONS = ['cs_live_a19G94w6qIQYXaKSrmeJtoWr2Fm0XQl8Il6nNkwU38VOBr0PRE7McFPhUd']

export type StripeReader = {
  retrieve: (id: string) => Promise<Stripe.Checkout.Session>
  lineItems: (id: string) => Promise<Stripe.LineItem[]>
}

export type PlanRow = { id: string; ok: boolean; problem?: string; order?: OfficeShopOrder }

const ukDay = (unix: number) => new Date(unix * 1000).toLocaleDateString('en-CA', { timeZone: 'Europe/London' })

/** Fetches each session read-only and checks it is the paid order we expect before building the payload. */
export async function planBackfill(reader: StripeReader): Promise<PlanRow[]> {
  const out: PlanRow[] = []
  for (const b of BACKFILL_SESSIONS) {
    if (EXCLUDED_SESSIONS.includes(b.id)) { out.push({ id: b.id, ok: false, problem: 'excluded test session' }); continue }
    const s = await reader.retrieve(b.id)
    const problems: string[] = []
    if (s.payment_status !== 'paid') problems.push(`not paid (${s.payment_status})`)
    if (!s.livemode) problems.push('not live mode')
    if (s.amount_total !== b.expect.pence) problems.push(`amount ${s.amount_total} ≠ ${b.expect.pence}`)
    if ((s.customer_details?.name || '').trim() !== b.expect.name) problems.push(`name "${s.customer_details?.name}" ≠ "${b.expect.name}"`)
    if (ukDay(s.created) !== b.expect.date) problems.push(`date ${ukDay(s.created)} ≠ ${b.expect.date}`)
    if (s.metadata?.source !== 'forza-karate-website' || s.metadata?.kind) problems.push('not a website shop session')
    if (problems.length) { out.push({ id: b.id, ok: false, problem: problems.join('; ') }); continue }
    const items = await reader.lineItems(b.id)
    out.push({ id: b.id, ok: true, order: buildOfficeShopOrder(s, items, { notes: b.notes }) })
  }
  return out
}
