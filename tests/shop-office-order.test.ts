import { describe, it, expect, vi, beforeEach } from 'vitest'
import type Stripe from 'stripe'
import { buildOfficeShopOrder, isShopSession } from '@/lib/shop/office-order'
import { BACKFILL_SESSIONS, EXCLUDED_SESSIONS, planBackfill } from '@/lib/shop/backfill'

const session = (over: Partial<Stripe.Checkout.Session> = {}) => ({
  id: 'cs_test_shop1', payment_status: 'paid', livemode: false, amount_total: 4650, currency: 'gbp', created: 1_796_000_000,
  payment_intent: 'pi_test1', customer_email: null,
  customer_details: { name: '  Sample  Parent ', email: 'parent@example.test', phone: null, address: { line1: '1 Test Road', line2: '', city: 'Rayleigh', state: 'Essex', postal_code: 'ss6 1aa', country: 'GB' } },
  metadata: { source: 'forza-karate-website', items: 'Gi 160cm ×1; Belt Yellow ×1' },
  ...over,
}) as unknown as Stripe.Checkout.Session
const line = (desc: string, pence: number, md: Record<string, string>, qty = 1) =>
  ({ description: desc, quantity: qty, amount_total: pence * qty, price: { unit_amount: pence, product: { id: 'prod_x', name: desc, metadata: md } } }) as unknown as Stripe.LineItem

describe('shop session → Forza Office payload', () => {
  it('spots website shop sessions only', () => {
    expect(isShopSession(session())).toBe(true)
    expect(isShopSession(session({ metadata: { source: 'forza-karate-website', kind: 'grading', items: 'x' } }))).toBe(false)
    expect(isShopSession(session({ metadata: {} }))).toBe(false) // e.g. awards-evening payment link
    expect(isShopSession(session({ metadata: { source: 'forza-karate-website' } }))).toBe(false)
  })
  it('builds items with size/colour from product metadata, tidy name and address', () => {
    const o = buildOfficeShopOrder(session(), [
      line('Official Forza Karate Club Gi — 160cm', 4000, { productKey: 'blitz-gi', size: '160cm' }),
      line('Belt — Yellow', 325, { productKey: 'belt', size: 'Yellow', colour: 'Yellow' }, 2),
    ])
    expect(o).toMatchObject({
      stripeSessionId: 'cs_test_shop1', paymentIntentId: 'pi_test1', customerName: 'Sample Parent', customerEmail: 'parent@example.test',
      totalPence: 4650, currency: 'gbp', delivery: '1 Test Road, Rayleigh, Essex, SS6 1AA, GB', paidAt: new Date(1_796_000_000_000).toISOString(),
    })
    expect(o.items).toEqual([
      { name: 'Official Forza Karate Club Gi — 160cm', productKey: 'blitz-gi', size: '160cm', colour: null, qty: 1, unitPence: 4000, totalPence: 4000 },
      { name: 'Belt — Yellow', productKey: 'belt', size: 'Yellow', colour: 'Yellow', qty: 2, unitPence: 325, totalPence: 650 },
    ])
  })
  it('falls back to the items summary and drops a country-only address', () => {
    const o = buildOfficeShopOrder(session({ customer_details: { name: null, email: 'x@example.test', address: { country: 'GB' } } as never }), [])
    expect(o.items).toHaveLength(1)
    expect(o.items[0]).toMatchObject({ name: 'Gi 160cm ×1; Belt Yellow ×1', qty: 1, totalPence: 4650 })
    expect(o.customerName).toBe('Online customer')
    expect(o.delivery).toBeNull()
  })
})

describe('backfill plan', () => {
  it('covers exactly the 3 missed Nov orders and never the June £5 test', () => {
    expect(BACKFILL_SESSIONS.map(b => [b.expect.date, b.expect.pence])).toEqual([['2026-11-17', 6500], ['2026-11-18', 4000], ['2026-11-24', 6500]])
    for (const b of BACKFILL_SESSIONS) expect(EXCLUDED_SESSIONS).not.toContain(b.id)
    expect(BACKFILL_SESSIONS[0].notes).toMatch(/POSSIBLE DUPLICATE/)
  })
  it('refuses a session that is not the paid order we expect', async () => {
    const [b] = BACKFILL_SESSIONS
    const lineItems = vi.fn(async () => [])
    const plan = await planBackfill({
      retrieve: async id => session({ id, livemode: true, amount_total: id === b.id ? 999 : 0, payment_status: 'unpaid' }),
      lineItems,
    })
    expect(plan.every(r => !r.ok)).toBe(true)
    expect(plan[0].problem).toMatch(/not paid.*amount 999/)
    expect(lineItems).not.toHaveBeenCalled()
  })
  it('builds the payload with the duplicate note when everything matches', async () => {
    const plan = await planBackfill({
      retrieve: async id => {
        const b = BACKFILL_SESSIONS.find(x => x.id === id)!
        return session({ id, livemode: true, amount_total: b.expect.pence, created: Date.parse(`${b.expect.date}T12:00:00Z`) / 1000,
          customer_details: { name: b.expect.name, email: 'c@example.test', address: null } as never })
      },
      lineItems: async () => [line('Item', 6500, {})],
    })
    expect(plan.map(r => r.ok)).toEqual([true, true, true])
    expect(plan[0].order?.notes).toMatch(/POSSIBLE DUPLICATE/)
    expect(plan[0].order?.customerName).toBe('Ashley Hray')
  })
})

// ── Stripe webhook: shop sessions are handed to Forza Office ──
const listLineItems = vi.fn()
const fetchMock = vi.fn()
let event: any
vi.mock('@/lib/gocardless/fulfil', () => ({ recordCardPaid: vi.fn() }))
vi.mock('@/lib/paid/stripe', () => ({ getForzaStripe: () => ({ webhooks: { constructEvent: () => event }, checkout: { sessions: { listLineItems } } }) }))
vi.mock('@/lib/paid/honbu-trial', () => ({ postTrialToHonbu: vi.fn() }))
vi.mock('@/lib/email', () => ({ emailConfigured: () => false, envAddresses: () => [], esc: (s: string) => s, sendEmail: vi.fn() }))
const released: string[] = []
vi.mock('@/lib/paid/once', () => ({ claimOnce: async () => 'claimed', releaseOnce: async (k: string) => { released.push(k) } }))

describe('Stripe webhook → Forza Office shop order', () => {
  let POST: (r: Request) => Promise<Response>
  beforeEach(async () => {
    process.env.FORZA_STRIPE_WEBHOOK_SECRET = 'whsec_x'
    process.env.CLUB_HONBU_WEBHOOK_SECRET = 'shared'
    process.env.CLUB_HONBU_URL = 'https://office.example.test/'
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockReset(); listLineItems.mockReset(); released.length = 0
    listLineItems.mockResolvedValue({ data: [line('Official Forza Karate Club Gi — 150cm', 4000, { productKey: 'blitz-gi', size: '150cm' })] })
    event = { type: 'checkout.session.completed', data: { object: session({ amount_total: 4000 }) } }
    POST = (await import('@/app/api/stripe/webhook/route')).POST as never
  })
  const req = () => new Request('http://x', { method: 'POST', body: '{}', headers: { 'stripe-signature': 's' } })

  it('posts the paid shop order to Office with the shared secret', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: true, id: 7 }), { status: 200 }))
    const res = await POST(req())
    expect(res.status).toBe(200)
    expect(listLineItems).toHaveBeenCalledWith('cs_test_shop1', { limit: 100, expand: ['data.price.product'] })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://office.example.test/api/webhooks/website/shop-order?token=shared')
    const body = JSON.parse(init.body)
    expect(body).toMatchObject({ stripeSessionId: 'cs_test_shop1', totalPence: 4000, items: [{ size: '150cm', productKey: 'blitz-gi' }] })
  })
  it('Office down → 500 so Stripe retries, once-marker released', async () => {
    fetchMock.mockResolvedValue(new Response('nope', { status: 502 }))
    expect((await POST(req())).status).toBe(500)
    expect(released).toEqual(['checkout-cs_test_shop1'])
  })
  it('unpaid shop sessions and plain payment links are not sent', async () => {
    event = { type: 'checkout.session.completed', data: { object: session({ payment_status: 'unpaid' }) } }
    expect(await (await POST(req())).json()).toMatchObject({ skipped: 'unpaid' })
    event = { type: 'checkout.session.completed', data: { object: session({ metadata: {} }) } }
    expect(await (await POST(req())).json()).toMatchObject({ skipped: 'not ours' })
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
