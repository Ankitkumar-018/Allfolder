// Gemini is used ONLY to turn a user message into structured fields.
// It never writes prices, quantities, discounts or API payloads — engine.js does that.
const { GoogleGenAI } = require('@google/genai');

const MODEL = () => process.env.GEMINI_MODEL || 'gemini-3.5-flash';
let ai;

function buildPrompt(catalog, order, lastBotAsk) {
  const list = Object.entries(catalog).map(([id, p]) => `- ${id}: "${p.name}" plans=${Object.keys(p.plans).join('/')}`).join('\n');
  return `You extract structured data from ONE customer message in a sales chat. Output JSON only.

Catalog:
${list}

Current order context: ${JSON.stringify(order)}
Bot's last message to the user: ${JSON.stringify(lastBotAsk || '')}

Return JSON with exactly these keys:
- "item_mention": string|null — product the user names/describes (even with typos), else null.
- "sku_id": string|null — the catalog SKU id the mention clearly refers to (handle typos/informal names like "arrow mesh wifi" -> SKU_MESH_WIFI6, "sink hub" -> SKU_TEAM_HUB). If the mention is a product NOT in the catalog (e.g. Netgear Orbi, Google Nest, AirPods Max), sku_id MUST be null.
- "plan": string|null — plan code UPPERCASE (STD, PRO, CARE) if stated, else null.
- "requirement": number|null — how many rooms/people/seats/etc. the user needs covered (or number of units if they explicitly ask for units). null if not stated in this message.
- "requirement_is_units": boolean — true only if the number is explicitly a count of units/pieces/devices to buy (e.g. "I want 3 units", "2 pairs of AirPods").
- "intent": one of "provide_info" | "price_objection" | "confirm" | "decline" | "question" | "other".
   price_objection = complains price is high/too expensive/asks for discount/cheaper/coupon/deal.
   confirm = clearly agrees to book/buy the order as stated ("yes", "book it", "go ahead", "okay book it", "confirm").
   decline = cancels / does not want it.
- "requested_promo_code": string|null — any promo/coupon code the user types (uppercase), else null.
- "asks_discount": boolean — user asks for a specific percentage/discount/promo.
Do not invent values. Only use what this message says (plus context to resolve short replies like "PRO" or "7").`;
}

async function extract(message, catalog, order, lastBotAsk) {
  if (!process.env.GEMINI_API_KEY) return heuristic(message, catalog);
  ai = ai || new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const models = [MODEL(), process.env.GEMINI_FALLBACK_MODEL || 'gemini-flash-latest'];
  let lastErr;
  for (let attempt = 0; attempt < 4; attempt++) {
    const model = models[attempt < 2 ? 0 : 1];
    try {
      const res = await ai.models.generateContent({
        model,
        contents: message,
        config: { systemInstruction: buildPrompt(catalog, order, lastBotAsk), responseMimeType: 'application/json', temperature: 0 },
      });
      const raw = JSON.parse((res.text || '').replace(/^```json|```$/g, '').trim());
      return normalize(raw, catalog);
    } catch (e) {
      lastErr = e;
      await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
    }
  }
  console.warn('[nlu] Gemini failed after retries, using heuristic fallback:', String(lastErr.message).slice(0, 200));
  return { ...heuristic(message, catalog), fallback: true };
}

function normalize(r, catalog) {
  const sku = r.sku_id && catalog[r.sku_id] ? r.sku_id : null; // code-side validation of LLM output
  const num = Number(r.requirement);
  return {
    item_mention: r.item_mention || null,
    sku_id: sku,
    plan: r.plan ? String(r.plan).toUpperCase() : null,
    requirement: Number.isFinite(num) && num > 0 ? Math.ceil(num) : null,
    requirement_is_units: !!r.requirement_is_units,
    intent: ['provide_info', 'price_objection', 'confirm', 'decline', 'question', 'other'].includes(r.intent) ? r.intent : 'other',
    requested_promo_code: r.requested_promo_code ? String(r.requested_promo_code).toUpperCase() : null,
    asks_discount: !!r.asks_discount,
  };
}

// Offline fallback so the demo never hard-fails if the API is down.
function heuristic(m, catalog) {
  const t = m.toLowerCase();
  let sku = null, mention = null;
  if (/air\s*pods?\s*pro/.test(t)) sku = 'SKU_AIRPODS_PRO2';
  else if (/(mesh|wi-?fi|aero|arrow)/.test(t)) sku = 'SKU_MESH_WIFI6';
  else if (/(hub|conference|sync|sink)/.test(t)) sku = 'SKU_TEAM_HUB';
  if (sku) mention = sku; else if (/(netgear|orbi|nest|eero|airpods max|router|iphone)/.test(t)) mention = 'unknown';
  const plan = (t.replace(/air\s*pods?\s*pro/g, ' ').match(/\b(std|standard|pro|care)\b/) || [])[1];
  const n = (t.replace(/[a-z]+\d+/g, ' ').replace(/\d+\s*%/g, ' ').match(/\b(\d+)\b/) || [])[1];
  const code = (m.match(/\b([A-Z]{3,}\d{1,3})\b/) || [])[1] || null;
  let intent = 'provide_info';
  if (/(expensive|too much|costly|cheaper|discount|lower|deal|off\b|coupon|promo|%)/.test(t) || code) intent = 'price_objection';
  else if (/\b(yes|yep|yeah|book|confirm|go ahead|okay|ok|sure|proceed)\b/.test(t) && !n && !plan) intent = 'confirm';
  else if (/\b(no|cancel|stop|not interested)\b/.test(t)) intent = 'decline';
  return normalize({
    item_mention: mention, sku_id: sku, plan: plan ? ({ standard: 'STD' }[plan] || plan.toUpperCase()) : null,
    requirement: n ? Number(n) : null, requirement_is_units: /\bunits?\b/.test(t), intent,
    requested_promo_code: code, asks_discount: /(discount|%|off\b)/.test(t),
  }, catalog);
}

module.exports = { extract, heuristic };
