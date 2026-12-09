// Backfill the 3 website shop orders paid in Nov 2026 before shop orders reached Forza Office.
// DRY RUN by default: reads Stripe (read-only) and prints what would be sent. Nothing is written anywhere.
//
//   FORZA_STRIPE_SECRET_KEY=rk_live_… pnpm dlx tsx@4 scripts/backfill-shop-orders.mts            # dry run
//   FORZA_STRIPE_SECRET_KEY=… CLUB_HONBU_URL=https://office.forzakarate.co.uk \
//     CLUB_HONBU_WEBHOOK_SECRET=… pnpm dlx tsx@4 scripts/backfill-shop-orders.mts --send           # after Office go-live only
//
// Safe to run twice: Forza Office records each Stripe session once (returns duplicate: true).
// A restricted key with Checkout Sessions: Read is enough.
import Stripe from 'stripe'
import { planBackfill } from '../lib/shop/backfill'
import { postShopOrderToOffice } from '../lib/shop/office-order'

const send = process.argv.includes('--send')
const key = process.env.FORZA_STRIPE_SECRET_KEY?.trim()
if (!key) { console.error('Set FORZA_STRIPE_SECRET_KEY (read access to Checkout Sessions is enough).'); process.exit(1) }
const stripe = new Stripe(key, { apiVersion: '2026-04-22.dahlia' })

const plan = await planBackfill({
  retrieve: id => stripe.checkout.sessions.retrieve(id),
  lineItems: async id => (await stripe.checkout.sessions.listLineItems(id, { limit: 100, expand: ['data.price.product'] })).data,
})

let failed = false
for (const row of plan) {
  if (!row.ok || !row.order) { console.log(`SKIP ${row.id}: ${row.problem}`); failed = true; continue }
  const o = row.order
  console.log(`\n${o.paidAt.slice(0, 10)}  ${o.customerName}  £${(o.totalPence / 100).toFixed(2)}  ${o.stripeSessionId}`)
  for (const i of o.items) console.log(`   ${i.qty} × ${i.name}  £${(i.totalPence / 100).toFixed(2)}`)
  if (o.notes) console.log(`   notes: ${o.notes}`)
  if (!send) continue
  const r = await postShopOrderToOffice(o)
  console.log(r.ok ? `   → Forza Office: ${r.duplicate ? 'already there' : 'added'}` : `   → FAILED ${r.status ?? ''} ${r.detail ?? ''}`)
  if (!r.ok) failed = true
}
console.log(send ? '\nDone.' : '\nDRY RUN — nothing sent. Add --send after Forza Office Shop is live.')
process.exit(failed ? 1 : 0)
