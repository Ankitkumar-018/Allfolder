import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useSpring, useTransform } from 'framer-motion';

const uid = () => crypto.randomUUID();
const sessionId = (() => { let s = localStorage.getItem('sid'); if (!s) { s = uid(); localStorage.setItem('sid', s); } return s; })();
const COLORS = ['#FF5CAA', '#B6F23A', '#5B8CFF'];
const EMOJI = { SKU_AIRPODS_PRO2: '🎧', SKU_MESH_WIFI6: '🛜', SKU_TEAM_HUB: '📹' };

const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
const money = n => '$' + Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pop = { type: 'spring', stiffness: 500, damping: 30 };

function AnimatedMoney({ value }) {
  const spring = useSpring(value || 0, { stiffness: 110, damping: 20 });
  useEffect(() => { spring.set(value || 0); }, [value]);
  const text = useTransform(spring, v => money(v));
  return <motion.span>{text}</motion.span>;
}

function Confetti({ fire }) {
  const bits = useMemo(() => Array.from({ length: 40 }, (_, i) => ({
    id: i, x: (Math.random() - 0.5) * 800, y: -(Math.random() * 420 + 120), r: Math.random() * 540,
    c: ['#FF5CAA', '#B6F23A', '#5B8CFF', '#FFD93D', '#C8A2FF'][i % 5], s: 9 + Math.random() * 9,
  })), [fire]);
  if (!fire) return null;
  return (
    <div className="confetti" key={fire}>
      {bits.map(b => (
        <motion.i key={b.id} style={{ background: b.c, width: b.s, height: b.s }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: b.x, y: [0, b.y, 340], opacity: [1, 1, 0], rotate: b.r }}
          transition={{ duration: 1.9, ease: 'easeOut' }} />
      ))}
    </div>
  );
}

const Typing = () => (
  <div className="typing">{[0, 1, 2].map(i => (
    <motion.span key={i} animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.12 }} />
  ))}</div>
);

function ApiCall({ a }) {
  const book = a.fn === 'create_booking';
  return (
    <motion.pre className={`call ${book ? 'book' : ''}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
      <b>{book ? 'POST' : 'GET'} /{a.fn}</b>{'\n'}{JSON.stringify(a.args)}{'\n'}<span>→ {JSON.stringify(a.result)}</span>
    </motion.pre>
  );
}

export default function App() {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [info, setInfo] = useState(null);
  const [awaiting, setAwaiting] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [catalog, setCatalog] = useState({});
  const [boom, setBoom] = useState(0);
  const ctrl = useRef(null);
  const end = useRef(null);
  const inputRef = useRef(null);

  const resync = async () => {
    const r = await fetch(`/api/session/${sessionId}`).then(r => r.json()).catch(() => null);
    if (r) { setMsgs(r.history.map(h => ({ role: h.role, text: h.text, apiCalls: h.apiCalls }))); setAwaiting(r.awaiting); setBookings(r.bookings || []); }
  };
  useEffect(() => { resync(); fetch('/api/catalog').then(r => r.json()).then(setCatalog).catch(() => {}); }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);

  // Never blocked while a request is in flight: the server serialises turns and dedupes bookings.
  const send = async (text) => {
    text = (text ?? input).trim();
    if (!text) return;
    setInput('');
    setAwaiting(false);
    setMsgs(m => [...m, { role: 'user', text }]);
    setBusy(true);
    const c = new AbortController(); ctrl.current = c;
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: c.signal,
        body: JSON.stringify({ sessionId, messageId: uid(), message: text }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setInfo(d.state); setAwaiting(d.state.awaitingConfirmation); setBookings(d.state.bookings);
      setMsgs(m => [...m, { role: 'bot', text: d.reply, apiCalls: d.apiCalls }]);
      if (d.apiCalls?.some(a => a.fn === 'create_booking')) setBoom(b => b + 1);
    } catch (e) {
      setMsgs(m => [...m, { role: 'sys', text: e.name === 'AbortError' ? 'Interrupted — syncing with the server…' : (e.message || 'Network error') }]);
      setTimeout(resync, 2500);
    } finally { setBusy(false); }
  };

  const reset = () => { localStorage.removeItem('sid'); location.reload(); };
  const o = info?.order;
  const canNegotiate = awaiting && (info?.tier?.pct ?? 0) < 15;

  return (
    <MotionConfig reducedMotion="user">
      <div className="app">
        <Confetti fire={boom} />
        <header>
          <motion.div className="logo" initial={{ rotate: -8, scale: 0.8 }} animate={{ rotate: -2, scale: 1 }} transition={pop}>salesy<i>✦</i></motion.div>
          <span className="tag">ai sales agent · 100% accurate bookings</span>
          <button className="btn small" onClick={reset}>new chat</button>
        </header>

        <div className="body">
          <main className="chat card">
            <div className="msgs">
              {msgs.length === 0 && (
                <div className="hero">
                  <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>what do you <mark>want</mark> today?</motion.h1>
                  <p>pick a drop or just type — typos &amp; slang are fine</p>
                  <div className="products">
                    {Object.entries(catalog).map(([id, p], i) => (
                      <motion.button key={id} className="product" style={{ background: COLORS[i % 3] }}
                        initial={{ y: 30, opacity: 0, rotate: 0 }} animate={{ y: 0, opacity: 1, rotate: [-2, 1.5, -1][i % 3] }}
                        transition={{ ...pop, delay: 0.1 + i * 0.08 }}
                        whileHover={{ y: -6, rotate: 0, scale: 1.04 }} onClick={() => send(`I'm interested in the ${p.name}`)}>
                        <span className="em">{EMOJI[id]}</span>
                        <b>{p.name}</b>
                        <small>covers {p.max_capacity_per_unit} / unit</small>
                        <div className="plans">{Object.entries(p.plans).map(([k, v]) => <u key={k}>{k} ${v}</u>)}</div>
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
              <AnimatePresence initial={false}>
                {msgs.map((m, i) => (
                  <motion.div key={i} className={`m ${m.role}`}
                    initial={{ opacity: 0, y: 16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={pop}>
                    <div className="bubble">{m.text.split('\n').map((l, j) => <p key={j} dangerouslySetInnerHTML={{ __html: esc(l) }} />)}</div>
                    {m.apiCalls?.map((a, k) => <ApiCall key={k} a={a} />)}
                  </motion.div>
                ))}
                {busy && <motion.div key="t" className="m bot" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }}><div className="bubble"><Typing /></div></motion.div>}
              </AnimatePresence>
              <AnimatePresence>
                {awaiting && !busy && (
                  <motion.div className="actions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6, transition: { duration: 0.12 } }}>
                    <button className="btn lime" onClick={() => send('Yes, book it!')}>✓ yes, book it</button>
                    {canNegotiate && <button className="btn yellow" onClick={() => send("that's too expensive")}>too pricey</button>}
                    <button className="btn white" onClick={() => inputRef.current?.focus()}>change something</button>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={end} />
            </div>

            <form onSubmit={e => { e.preventDefault(); send(); }}>
              <input ref={inputRef} value={input} onChange={e => setInput(e.target.value)} placeholder="type here…" autoFocus />
              <AnimatePresence>
                {busy && <motion.button type="button" className="btn red" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} onClick={() => ctrl.current?.abort()}>stop</motion.button>}
              </AnimatePresence>
              <button type="submit" className="btn pink">send →</button>
            </form>
          </main>

          <aside className="card receipt">
            <h4>RECEIPT <span>#{sessionId.slice(0, 4).toUpperCase()}</span></h4>
            {o?.sku ? (
              <div className="rows">
                <Row k="item" v={`${EMOJI[o.sku] || ''} ${catalog[o.sku]?.name || o.sku}`} />
                <Row k="plan" v={o.plan || '—'} />
                <Row k="qty" v={o.quantity ? `${o.quantity} unit${o.quantity > 1 ? 's' : ''}` : '—'} />
                <Row k="promo" v={info.tier?.code ? `${info.tier.code} (−${info.tier.pct}%)` : 'none'} hot={!!info.tier?.code} />
                {info.total != null && <div className="total"><span>TOTAL</span><b><AnimatedMoney value={info.total} /></b></div>}
                <motion.div key={String(awaiting)} className={`status ${awaiting ? 'wait' : ''}`} initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={pop}>
                  {awaiting ? 'waiting for your yes' : 'building your order…'}
                </motion.div>
              </div>
            ) : <p className="empty">nothing here yet.<br />add something →</p>}
            {bookings.length > 0 && (
              <div className="done">
                {bookings.map(b => (
                  <motion.div key={b.booking_id} className="ticket" initial={{ scale: 1.6, rotate: -14, opacity: 0 }} animate={{ scale: 1, rotate: -3, opacity: 1 }} transition={pop}>
                    <b>BOOKED ✓</b>{b.booking_id}<small>{b.quantity}× {b.plan_code} · {money(b.final_price)}</small>
                  </motion.div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
    </MotionConfig>
  );
}

const Row = ({ k, v, hot }) => <div className={`row ${hot ? 'hot' : ''}`}><span>{k}</span><b>{v}</b></div>;
