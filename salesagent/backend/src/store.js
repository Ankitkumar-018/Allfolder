const crypto = require('crypto');
const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema({ _id: String, state: mongoose.Schema.Types.Mixed }, { minimize: false });
const bookingSchema = new mongoose.Schema({
  idempotencyKey: { type: String, unique: true, required: true },
  sessionId: String,
  booking_id: String,
  sku_id: String, plan_code: String, quantity: Number,
  promo_code: { type: String, default: null }, final_price: Number,
}, { timestamps: true });
const SessionModel = mongoose.models.Session || mongoose.model('Session', sessionSchema);
const BookingModel = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

let useMongo = false;
const memSessions = new Map();
const memBookings = new Map();

async function init(uri) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    await BookingModel.init(); // builds the unique index
    useMongo = true;
    console.log('[store] MongoDB connected');
  } catch (e) {
    console.warn('[store] MongoDB unavailable, using in-memory store:', e.message);
  }
}

const newState = () => ({ history: [], order: { sku: null, plan: null, quantity: null, requirement: null }, objections: 0, tier: 0, awaiting: null, booked: [], processed: {}, catalogFetched: false });

async function loadSession(id) {
  if (useMongo) { const d = await SessionModel.findById(id).lean(); return d ? d.state : newState(); }
  return memSessions.get(id) ? JSON.parse(JSON.stringify(memSessions.get(id))) : newState();
}
async function saveSession(id, state) {
  if (useMongo) await SessionModel.findByIdAndUpdate(id, { state }, { upsert: true });
  else memSessions.set(id, JSON.parse(JSON.stringify(state)));
}

// Per-session serial queue: turns (and therefore "yes" x2) never run concurrently for a session.
const queues = new Map();
function withSessionLock(id, fn) {
  const prev = queues.get(id) || Promise.resolve();
  const run = prev.catch(() => {}).then(fn);
  const tail = run.catch(() => {});
  queues.set(id, tail);
  tail.then(() => { if (queues.get(id) === tail) queues.delete(id); });
  return run;
}

// POST /api/bookings. Idempotent on idempotencyKey (DB-enforced unique index too).
async function create_booking({ sku_id, plan_code, quantity, promo_code, final_price }, { idempotencyKey, sessionId }) {
  await new Promise(r => setTimeout(r, 1500)); // simulate 1-2s latency
  const doc = { idempotencyKey, sessionId, sku_id, plan_code, quantity, promo_code: promo_code ?? null, final_price };
  if (useMongo) {
    const existing = await BookingModel.findOne({ idempotencyKey }).lean();
    if (existing) return { ...existing, deduped: true };
    doc.booking_id = 'BK-' + crypto.randomBytes(4).toString('hex').toUpperCase();
    try { await BookingModel.create(doc); } catch (e) {
      if (e.code === 11000) return { ...(await BookingModel.findOne({ idempotencyKey }).lean()), deduped: true };
      throw e;
    }
    return doc;
  }
  if (memBookings.has(idempotencyKey)) return { ...memBookings.get(idempotencyKey), deduped: true };
  doc.booking_id = 'BK-' + crypto.randomBytes(4).toString('hex').toUpperCase();
  memBookings.set(idempotencyKey, doc);
  return doc;
}

module.exports = { init, loadSession, saveSession, withSessionLock, create_booking, newState };
