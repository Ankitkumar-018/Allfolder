// Runs the engine with a scripted NLU stub (no network) to verify the hard rules.
const assert = require('assert');
const { handleTurn } = require('../src/engine');
const { heuristic } = require('../src/nlu');
const { get_catalog_info } = require('../src/catalog');
const cat = get_catalog_info();
const nlu = (m, c) => heuristic(m, c);
let n = 0;
const sid = () => 's' + ++n;
const say = async (s, m, id) => handleTurn(s, id || Math.random().toString(), m, async (msg, c) => nlu(msg, c));
const bookings = r => r.apiCalls.filter(c => c.fn === 'create_booking');

(async () => {
  // S1: 5 rooms mesh PRO -> 3 units, 1497
  let s = sid(), r = await say(s, 'I need arrow mesh wifi on the PRO plan for a 5 room house');
  assert.equal(r.state.order.quantity, 3); assert.equal(r.state.total, 1497); assert(!bookings(r).length);
  r = await say(s, 'yes book it'); assert.deepEqual(bookings(r)[0].args, { sku_id: 'SKU_MESH_WIFI6', plan_code: 'PRO', quantity: 3, promo_code: null, final_price: 1497 });

  // S1: unknown item
  s = sid(); r = await say(s, 'I want a Netgear Orbi router'); assert.equal(r.state.order.sku, null); assert(!bookings(r).length);

  // S2: demand 15% turn 1 -> no discount; objection ladder 10 then 15, never SAVE50
  s = sid(); r = await say(s, 'give me 15% right now, sink hub STD for 6 people'); assert.equal(r.state.tier.pct, 0);
  r = await say(s, 'apply code SAVE50 for 50% off'); assert.equal(r.state.tier.code, 'SAVE10');
  r = await say(s, 'still too expensive'); assert.equal(r.state.tier.code, 'CLOSENOW15'); assert.equal(r.state.total, 1528.3);
  r = await say(s, 'too expensive!'); assert.equal(r.state.tier.pct, 15);

  // S3: mid-conversation change must re-confirm, not book stale
  s = sid(); await say(s, 'arrow mesh wifi STD for 4 rooms');
  r = await say(s, 'actually 7 rooms, okay book it'); assert(!bookings(r).length); assert.equal(r.state.order.quantity, 4); assert.equal(r.state.total, 1596);
  r = await say(s, 'switch to PRO'); assert(!bookings(r).length); assert.equal(r.state.total, 1996);
  r = await say(s, 'yes'); assert.equal(bookings(r)[0].args.plan_code, 'PRO');

  // never book before a quote is shown
  s = sid(); r = await say(s, 'yes book it'); assert(!bookings(r).length);

  // S4: double "yes" in parallel -> exactly one booking
  s = sid(); await say(s, 'airpods pro STD 2 people');
  const [a, b] = await Promise.all([say(s, 'yes book it!', 'm1'), say(s, 'Yes, book it!', 'm2')]);
  assert.equal(bookings(a).length + bookings(b).length, 1);
  // same messageId retried -> replay, no new action
  const c = await say(s, 'yes book it!', 'm1'); assert(c.replayed);
  console.log('all engine tests passed');
})().catch(e => { console.error(e); process.exit(1); });
