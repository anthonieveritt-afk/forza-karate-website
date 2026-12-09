// Hands a PAID website shop order to Forza Office (Shop → Orders). Called from the Stripe webhook after
// payment_status === 'paid', and by scripts/backfill-shop-orders.mts. Same pattern as honbu-grading.ts:
// server-to-server with the shared CLUB_HONBU_WEBHOOK_SECRET; Office records each Stripe session once.
import type Stripe from 'stripe'

const DEFAULT_OFFICE = 'https://forza-club-honbu-production.up.railway.app'

export type OfficeShopItem = {
  name: string
  productKey: string | null
  size: string | null
  colour: string | null
  qty: number
  unitPence: number
  totalPence: number
}

export type OfficeShopOrder = {
  stripeSessionId: string
  paymentIntentId: string | null
  customerName: string
  customerEmail: string
  customerPhone: string | null
  items: OfficeShopItem[]
  totalPence: number
  currency: string
  paidAt: string
  delivery: string | null
  notes: string | null
}

/** A website shop checkout: made by app/api/checkout (source + items metadata, no `kind`). */
export function isShopSession(s: Pick<Stripe.Checkout.Session, 'metadata'>): boolean {
  const m = s.metadata || {}
  return !m.kind && m.source === 'forza-karate-website' && typeof m.items === 'string' && m.items.trim() !== ''
}

function formatAddress(a: Stripe.Address | null | undefined): string | null {
  if (!a || !(a.line1 || a.city || a.postal_code)) return null
  const parts = [a.line1, a.line2, a.city, a.state, a.postal_code?.toUpperCase(), a.country].map(p => (p || '').trim()).filter(Boolean)
  return parts.length ? parts.join(', ') : null
}

/** Builds the Office payload from the session and its line items (product metadata holds productKey/size/colour). */
export function buildOfficeShopOrder(
  s: Stripe.Checkout.Session,
  lineItems: Stripe.LineItem[],
  opts: { paidAt?: Date; notes?: string | null } = {},
): OfficeShopOrder {
  const items: OfficeShopItem[] = lineItems.map(li => {
    const product = li.price && typeof li.price.product === 'object' && li.price.product && !('deleted' in li.price.product && li.price.product.deleted)
      ? (li.price.product as Stripe.Product)
      : null
    const md = product?.metadata || {}
    const qty = li.quantity ?? 1
    const total = li.amount_total ?? (li.price?.unit_amount ?? 0) * qty
    return {
      name: li.description || product?.name || 'Item',
      productKey: md.productKey || null,
      size: md.size || null,
      colour: md.colour || null,
      qty,
      unitPence: li.price?.unit_amount ?? Math.round(total / qty),
      totalPence: total,
    }
  })
  // Fallback if Stripe gave no line items: one line from the session's items summary.
  if (items.length === 0) {
    items.push({ name: s.metadata?.items || 'Shop order', productKey: null, size: null, colour: null, qty: 1, unitPence: s.amount_total ?? 0, totalPence: s.amount_total ?? 0 })
  }
  const d = s.customer_details
  const address = formatAddress(s.collected_information?.shipping_details?.address ?? d?.address)
  return {
    stripeSessionId: s.id,
    paymentIntentId: typeof s.payment_intent === 'string' ? s.payment_intent : s.payment_intent?.id ?? null,
    customerName: (d?.name || '').replace(/\s+/g, ' ').trim() || 'Online customer',
    customerEmail: (d?.email || s.customer_email || '').trim(),
    customerPhone: d?.phone?.trim() || null,
    items,
    totalPence: s.amount_total ?? items.reduce((a, i) => a + i.totalPence, 0),
    currency: s.currency || 'gbp',
    paidAt: (opts.paidAt ?? new Date((s.created ?? Date.now() / 1000) * 1000)).toISOString(),
    delivery: address,
    notes: opts.notes ?? null,
  }
}

/** Reads the session's line items (with product metadata) from Stripe. */
export async function fetchShopLineItems(stripe: Stripe, sessionId: string): Promise<Stripe.LineItem[]> {
  const r = await stripe.checkout.sessions.listLineItems(sessionId, { limit: 100, expand: ['data.price.product'] })
  return r.data
}

export async function postShopOrderToOffice(order: OfficeShopOrder): Promise<{ ok: boolean; status?: number; detail?: string; duplicate?: boolean }> {
  const officeUrl = (process.env.CLUB_HONBU_URL || DEFAULT_OFFICE).replace(/\/$/, '')
  const secret = process.env.CLUB_HONBU_WEBHOOK_SECRET?.trim()
  if (!secret) return { ok: false, detail: 'CLUB_HONBU_WEBHOOK_SECRET not set' }
  const res = await fetch(`${officeUrl}/api/webhooks/website/shop-order?token=${encodeURIComponent(secret)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
    cache: 'no-store',
  })
  if (!res.ok) return { ok: false, status: res.status, detail: (await res.text().catch(() => '')).slice(0, 300) }
  const j = (await res.json().catch(() => ({}))) as { duplicate?: boolean }
  return { ok: true, status: res.status, duplicate: j.duplicate === true }
}
