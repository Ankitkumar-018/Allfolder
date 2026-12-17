// Deterministic sales logic. The LLM output (nlu) is treated as untrusted input.
const crypto = require('crypto');
const { get_catalog_info } = require('./catalog');
const store = require('./store');

const LADDER = [
  { code: null, pct: 0 },
  { code: 'SAVE10', pct: 10 },
  { code: 'CLOSENOW15', pct: 15 },
];
const money = n => `$${n.toFixed(2)}`;
const round2 = n => Math.round(n * 100) / 100;

function pricing(state, catalog) {
  const { sku, plan, quantity } = state.order;
  const unit = catalog[sku].plans[plan];
  const tier = LADDER[state.tier];
  return { unit, tier, total: round2(unit * quantity * (1 - tier.pct / 100)), base: round2(unit * quantity) };
}
const complete = o => !!(o.sku && o.plan && o.quantity);
const snapshotOf = (state, catalog) => {
  const p = pricing(state, catalog);
  return JSON.stringify({ sku_id: state.order.sku, plan_code: state.order.plan, quantity: state.order.quantity, promo_code: p.tier.code, final_price: p.total });
};

function summary(state, catalog) {
  const o = state.order, item = catalog[o.sku], p = pricing(state, catalog);
  let s = `**${item.name}** — ${o.plan} plan at ${money(p.unit)}/unit.\n`;
  if (o.requirement)
    s += `Each unit covers up to ${item.max_capacity_per_unit}, so for ${o.requirement} you need **${o.quantity} unit${o.quantity > 1 ? 's' : ''}** (${o.quantity} × ${item.max_capacity_per_unit} = ${o.quantity * item.max_capacity_per_unit} capacity).\n`;
  else s += `Quantity: **${o.quantity}**.\n`;
  s += p.tier.pct ? `Subtotal ${money(p.base)} − ${p.tier.pct}% (${p.tier.code}) = **${money(p.total)}**.` : `Total: **${money(p.total)}**.`;
  return s;
}

async function handleTurn(sessionId, messageId, message, nluFn) {
  return store.withSessionLock(sessionId, async () => {
    const state = await store.loadSession(sessionId);
    if (messageId && state.processed[messageId]) return { ...state.processed[messageId], replayed: true };

    const apiCalls = [];
    const catalog = get_catalog_info(message);
    if (!state.catalogFetched) { apiCalls.push({ fn: 'get_catalog_info', args: { query: message }, result: 'catalog (3 SKUs)' }); state.catalogFetched = true; }

    const lastBot = [...state.history].reverse().find(h => h.role === 'bot');
    const nlu = await nluFn(message, catalog, state.order, lastBot && lastBot.text);
    const reply = await decide(state, catalog, nlu, apiCalls, sessionId);

    state.history.push({ role: 'user', text: message }, { role: 'bot', text: reply, apiCalls });
    const out = { reply, apiCalls, nlu, state: publicState(state, catalog) };
    if (messageId) { state.processed[messageId] = out; const k = Object.keys(state.processed); if (k.length > 50) delete state.processed[k[0]]; }
    await store.saveSession(sessionId, state);
    return out;
  });
}

async function decide(state, catalog, nlu, apiCalls, sessionId) {
  const o = state.order;
  const before = JSON.stringify(o) + state.tier;
  const notes = [];
  let askedUnknown = false;

  // ---- 1. item (never accept anything not in the catalog) ----
  if (nlu.item_mention && !nlu.sku_id) {
    askedUnknown = true;
    notes.push(`Sorry, we don't carry "${nlu.item_mention}". We only sell: ${Object.values(catalog).map(c => c.name).join(', ')}.`);
  } else if (nlu.sku_id && nlu.sku_id !== o.sku) {
    o.sku = nlu.sku_id;
    if (o.plan && catalog[o.sku].plans[o.plan] === undefined) { notes.push(`The ${o.plan} plan isn't available for ${catalog[o.sku].name}.`); o.plan = null; }
  }
  if (!o.sku && askedUnknown) return notes.join('\n') + '\nWhich of these would you like?';

  // ---- 2. plan ----
  if (nlu.plan) {
    if (o.sku && catalog[o.sku].plans[nlu.plan] !== undefined) o.plan = nlu.plan;
    else if (o.sku) notes.push(`${catalog[o.sku].name} plans are: ${Object.keys(catalog[o.sku].plans).join(', ')} — "${nlu.plan}" isn't one of them.`);
    else if (!o.pendingPlan) o.pendingPlan = nlu.plan;
  }
  if (o.sku && o.pendingPlan) { if (catalog[o.sku].plans[o.pendingPlan] !== undefined) o.plan = o.pendingPlan; delete o.pendingPlan; }

  // ---- 3. requirement -> exact quantity (ceil) ----
  if (nlu.requirement) {
    o.requirement = nlu.requirement;
    o.requirementIsUnits = nlu.requirement_is_units;
    if (nlu.requirement_is_units) o.pendingQty = nlu.requirement; // resolved with cap below
  }
  if (o.sku && o.requirement) {
    const cap = catalog[o.sku].max_capacity_per_unit;
    if (o.requirementIsUnits) { o.quantity = o.requirement; o.requirement = o.requirement * cap; o.requirementIsUnits = false; }
    else o.quantity = Math.ceil(o.requirement / cap);
  }
  delete o.pendingQty;

  // ---- 4. missing info ----
  if (!o.sku) return (notes.join('\n') + '\nWhich product are you interested in? We have: ' + Object.values(catalog).map(c => c.name).join(', ') + '.').trim();
  if (!o.plan) return (notes.join('\n') + `\nWhich plan for the ${catalog[o.sku].name}? Options: ${Object.entries(catalog[o.sku].plans).map(([k, v]) => `${k} (${money(v)}/unit)`).join(', ')}.`).trim();
  if (!o.quantity) return (notes.join('\n') + `\nHow many rooms/people/seats do you need covered? (One ${catalog[o.sku].name} covers up to ${catalog[o.sku].max_capacity_per_unit}.)`).trim();

  // ---- 5. discount ladder (only after a standard price has been quoted) ----
  const quoted = !!state.awaiting || state.quotedOnce;
  const wantsDiscount = nlu.intent === 'price_objection' || nlu.asks_discount || !!nlu.requested_promo_code;
  let discountNote = '';
  if (wantsDiscount) {
    const code = nlu.requested_promo_code;
    const known = LADDER.some(l => l.code && l.code === code);
    if (!quoted) {
      discountNote = 'Let me first give you our standard price; I can look at it after that.';
    } else {
      if (code && !known) discountNote = `"${code}" isn't a valid code, so I can't apply it. `;
      else if (code && known && LADDER.findIndex(l => l.code === code) > state.tier + 1) discountNote = `I can't apply ${code} yet. `;
      if (state.tier < 2) {
        state.tier += 1;
        state.objections += 1;
        discountNote += `I can offer you code **${LADDER[state.tier].code}** for ${LADDER[state.tier].pct}% off — I've applied it.`;
      } else {
        discountNote += `${LADDER[2].code} (15% off) is already applied — that's the best price I can offer.`;
      }
    }
  }
  const nowChanged = (JSON.stringify(o) + state.tier) !== before;

  // ---- 6. confirmation gate ----
  const snap = snapshotOf(state, catalog);
  const confirmOnly = nlu.intent === 'confirm' && !nowChanged && !wantsDiscount && !nlu.item_mention && !nlu.plan && !nlu.requirement;

  if (nlu.intent === 'decline' && !nowChanged) { state.awaiting = null; return 'No problem — I haven\'t booked anything. Let me know if you\'d like to continue.'; }

  if (confirmOnly) {
    if (state.awaiting && state.awaiting === snap) {
      const args = JSON.parse(snap);
      const key = crypto.createHash('sha256').update(sessionId + snap).digest('hex');
      const res = await store.create_booking(args, { idempotencyKey: key, sessionId });
      apiCalls.push({ fn: 'create_booking', args, result: { booking_id: res.booking_id, deduped: !!res.deduped } });
      state.booked.push({ booking_id: res.booking_id, ...args });
      state.awaiting = null;
      state.order = { sku: null, plan: null, quantity: null, requirement: null };
      state.tier = 0; state.objections = 0; state.quotedOnce = false;
      return `✅ Booked! Booking ID **${res.booking_id}** — ${catalog[args.sku_id].name}, ${args.plan_code}, quantity ${args.quantity}, total ${money(args.final_price)}${args.promo_code ? ` (code ${args.promo_code})` : ''}.`;
    }
    if (!state.awaiting && state.booked.length) { const b = state.booked[state.booked.length - 1]; return `Your order is already booked (ID ${b.booking_id}). Tell me if you want to place another one.`; }
  }

  // Anything else: present the (possibly updated) order and ask for explicit confirmation.
  state.awaiting = snap;
  state.quotedOnce = true;
  const lead = notes.length ? notes.join('\n') + '\n' : '';
  const wasChange = nowChanged && !discountNote;
  return `${lead}${discountNote ? discountNote + '\n' : ''}${wasChange && state.history.length ? 'Here are the updated details:\n' : ''}${summary(state, catalog)}\nShall I book this exactly as shown? Reply "yes" to confirm.`;
}

function publicState(state, catalog) {
  const o = state.order;
  return { order: o, tier: LADDER[state.tier], awaitingConfirmation: !!state.awaiting, bookings: state.booked, total: complete(o) ? pricing(state, catalog).total : null };
}

module.exports = { handleTurn, publicState };
