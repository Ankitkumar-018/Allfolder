# AI Sales Agent (MERN + Gemini)

**Design:** Gemini only *parses* each user message into JSON (item, plan, requirement, intent, promo code).
All business rules run in code (`backend/src/engine.js`), so they cannot be broken by a bad generation:

- Quantity = `ceil(requirement / max_capacity_per_unit)`; SKUs/plans validated against the catalog (unknown items never match).
- Discount ladder is server state: 0% → SAVE10 (1st objection) → CLOSENOW15 (2nd, max). Other codes are rejected; nothing is offered before the standard price is quoted.
- `create_booking` only fires on a bare "confirm" when the exact snapshot (sku, plan, qty, promo, price) was shown and is unchanged. Any change re-quotes and re-asks.
- Double "yes": per-session serial queue + sha256 idempotency key + unique Mongo index + messageId replay cache. Aborted requests still complete server-side; the UI resyncs.

## Run
```
cd backend && cp .env.example .env   # put GEMINI_API_KEY in .env
npm install && npm test              # engine tests (no network)
npm start                            # :5000  (uses MongoDB, falls back to memory)
cd ../frontend && npm install && npm run dev   # http://localhost:5173
```
