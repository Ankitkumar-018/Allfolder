import { useEffect, useRef, useState } from 'react'
import Character from './Character.jsx'
import { SITE, NAV, STATS, TICKER, REEL, SERVICES, CASES, PROCESS, INDUSTRIES, TOOLS, CERTS, FAQ, FOUNDER, PORTFOLIO } from './data.js'

const wa = (text) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`
const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN')

function useInView(opts = { threshold: 0.2 }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); io.disconnect() }
    }, opts)
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, seen]
}

function Reveal({ children, delay = 0, as: Tag = 'div', className = '' }) {
  const [ref, seen] = useInView({ threshold: 0.12 })
  return (
    <Tag ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  )
}

function CountUp({ value, prefix = '', suffix = '', decimals = 0 }) {
  const [ref, seen] = useInView()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!seen) return
    const t0 = performance.now()
    let raf
    const tick = (t) => {
      const p = Math.min((t - t0) / 1400, 1)
      setN(value * (1 - Math.pow(1 - p, 3)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, value])
  return <span ref={ref}>{prefix}{n.toFixed(decimals)}{suffix}</span>
}

function Nav() {
  const [open, setOpen] = useState(false)
  return (
    <header className="nav">
      <a href="#top" className="logo" aria-label="Grow With Us home">GROW<br />WITH US<i>↗</i></a>
      <nav className="pill" aria-label="Primary">
        {NAV.map(([l, h]) => <a key={h} href={h}>{l}</a>)}
      </nav>
      <div className="nav-right">
        <a className="nav-cta" href="#contact">Free audit</a>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
      {open && (
        <div className="drawer" onClick={() => setOpen(false)}>
          {NAV.map(([l, h]) => <a key={h} href={h}>{l}</a>)}
          <a href="#contact">Get free audit ↗</a>
        </div>
      )}
    </header>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <video className="hero-bg" src="/media/v50639.mp4" poster="/media/p50639.jpg" muted loop playsInline autoPlay preload="metadata" aria-hidden="true" />
      <div className="hero-top">
        <span className="chip mono"><b className="dot" /> Taking 3 new brands this month</span>
        <span className="mono hindi">बढ़ो हमारे साथ</span>
      </div>
      <h1>
        <span><b style={{ '--i': 0 }}>Grow your</b></span>
        <span><b style={{ '--i': 1 }}>business with</b></span>
        <span className="outline"><b style={{ '--i': 2 }}><i>data-driven</i></b></span>
        <span><b style={{ '--i': 3 }}>marketing<em>.</em></b></span>
      </h1>
      <div className="hero-mid">
        <p>India's performance-first digital marketing agency for D2C, fashion, Ayurveda and e-commerce brands. We don't sell vanity metrics. We sell <b>rupees in your bank account</b>.</p>
        <div className="hero-btns">
          <a href="#contact" className="btn btn-black">Get free audit <span>↗</span></a>
          <a href="#work" className="btn btn-line">See our results</a>
        </div>
      </div>

      <div className="sticker s1 mono"><small>Italian Collar</small><b>₹6L → ₹50L</b><small>monthly revenue</small></div>
      <div className="sticker s2 mono"><small>AgoraMart · fashion</small><b>4x</b><small>revenue in 7 months</small></div>

      <div className="meta mono">
        <div>Based in India · Serving worldwide</div>
        <a href="#stats" className="spin" aria-label="Scroll down">
          <svg className="ring" viewBox="0 0 120 120"><defs><path id="c" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
            <text><textPath href="#c">Scroll down • Scroll down • Scroll down •</textPath></text></svg>
          <span>↓</span>
        </a>
        <div className="r">₹50L+/mo scaled for one brand</div>
      </div>
    </section>
  )
}

function Marquee() {
  const a = 'We turn clicks into customers • '.repeat(3)
  const b = 'Performance • SEO • Social • WhatsApp • CRO • '.repeat(3)
  return (
    <div className="marquee" aria-hidden="true">
      <div className="row r1"><span>{a}</span><span>{a}</span></div>
      <div className="row r2"><span>{b}</span><span>{b}</span></div>
    </div>
  )
}

function Stats() {
  const t = TICKER.join('  •  ') + '  •  '
  return (
    <section className="numbers" id="stats">
      <div className="nums">
        {STATS.map((s, i) => (
          <Reveal key={s.label} delay={i * 70} className="num-card">
            <b className="num-b"><CountUp {...s} /></b>
            <em className="num-l mono">{s.label}</em>
          </Reveal>
        ))}
      </div>
      <div className="ticker" aria-hidden="true"><div><p>{t}{t}</p><p>{t}{t}</p></div></div>
    </section>
  )
}

function About() {
  const f = FOUNDER
  return (
    <section className="about" id="about">
      <div className="about-photo">
        {f.photo ? <img src="/media/founder.jpg" alt={f.name} /> : <Character />}
        <div className="badge mono">{f.role}</div>
      </div>
      <div className="about-body">
        <Reveal><span className="label mono dk">( 00 ) About me</span><h2>Hi, I'm {f.name}.<br />I build brands that sell.</h2></Reveal>
        <Reveal delay={80}>{f.bio.map((p) => <p key={p}>{p}</p>)}</Reveal>
        <Reveal delay={140} className="facts">
          {f.facts.map(([n, l]) => <div key={l}><b>{n}</b><span className="mono">{l}</span></div>)}
        </Reveal>
        <Reveal delay={200} className="skills">{f.skills.map((s) => <span key={s} className="mono">{s}</span>)}</Reveal>
        <div className="about-btns"><a className="btn btn-black" href="#contact">Work with me <span>↗</span></a><a className="btn btn-line" href={SITE.linkedin} target="_blank" rel="noreferrer">LinkedIn <span>↗</span></a></div>
      </div>
    </section>
  )
}

function Reel() {
  return (
    <section className="dark sec reel" id="reel">
      <Reveal><span className="label mono">( 01.5 ) The e-commerce journey</span><h2>From scroll<br />to doorstep</h2></Reveal>
      <div className="reel-grid">
        {REEL.map((r, i) => (
          <Reveal key={r.id} delay={i * 90} className="clip">
            <video src={`/media/v${r.id}.mp4`} poster={`/media/p${r.id}.jpg`} muted loop playsInline autoPlay preload="metadata" />
            <div className="clip-cap"><span className="mono">{r.step}</span><h3>{r.title}</h3><p>{r.text}</p></div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Services() {
  return (
    <section className="dark sec" id="services">
      <Reveal><span className="label mono">( 01 ) Services</span><h2>What we do</h2></Reveal>
      <div className="svc-list">
        {SERVICES.map(([t, d], i) => (
          <Reveal key={t} delay={i * 40} className="svc">
            <span className="n mono">0{i + 1}</span>
            <h3>{t}</h3>
            <p>{d}</p>
            <i className="arr" aria-hidden="true">↗</i>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Work() {
  const [active, setActive] = useState(0)
  const c = CASES[active]
  const max = Math.max(...c.chart)
  return (
    <section className="sec work" id="work">
      <Reveal><span className="label mono">( 02 ) Portfolio</span><h2>5 brands.<br /><i>Real growth.</i></h2></Reveal>
      <div className="brands" role="tablist">
        {CASES.map((x, i) => (
          <button key={x.brand} role="tab" aria-selected={i === active} className={`bt ${i === active ? 'on' : ''}`} onClick={() => setActive(i)}>
            <span className="mono">0{i + 1} · {x.tag.split(' · ')[0]}</span>
            <h4>{x.brand}</h4>
            <p>{x.story}</p>
            <strong>{x.from} <i>→</i> {x.to}<small className="mono">/ month</small></strong>
          </button>
        ))}
      </div>
      <article className="case" key={active}>
        <div className="case-media">
          <video src={`/media/v${c.media}.mp4`} poster={`/media/p${c.media}.jpg`} muted loop playsInline autoPlay preload="metadata" />
          <span className="mono">{c.tag}</span>
        </div>
        <div className="case-l">
          <h3>{c.brand}</h3>
          <p className="big-head">{c.headline}</p>
          <p className="what">{c.what}</p>
          <blockquote>“{c.quote}”<cite className="mono">— {c.who}</cite></blockquote>
        </div>
        <div className="case-r">
          <div className="ba">
            <div><small className="mono">Before</small><b>{c.from}</b></div>
            <i>→</i>
            <div className="after"><small className="mono">After · {c.period}</small><b>{c.to}</b></div>
          </div>
          <div className="metric-name mono">{c.metric} (₹ lakh)</div>
          <div className="bars" aria-hidden="true">
            {c.chart.map((v, i) => (
              <div key={i} className="bar"><i style={{ height: `${(v / max) * 100}%`, animationDelay: `${i * 70}ms` }} /><em className="mono">{v}</em></div>
            ))}
          </div>
        </div>
        <div className="kpis">
          {c.kpis.map(([k, a, b]) => (
            <div key={k}><small className="mono">{k}</small><s>{a}</s><b>{b}</b></div>
          ))}
        </div>
      </article>
    </section>
  )
}

function Calculator() {
  const [spend, setSpend] = useState(300000)
  const [roas, setRoas] = useState(4)
  const revenue = spend * roas
  return (
    <section className="calc-sec" id="calculator">
      <div className="calc">
        <Reveal className="calc-l">
          <span className="label mono dk">( 03 ) Growth calculator</span>
          <h2>What could your ad spend return?</h2>
          <p>Slide to see the revenue potential at the ROAS we typically deliver for Indian D2C brands (3x–6x).</p>
        </Reveal>
        <Reveal delay={100} className="calc-r">
          <label className="mono">Monthly ad spend <b>{inr(spend)}</b>
            <input type="range" min="50000" max="2000000" step="50000" value={spend} onChange={(e) => setSpend(+e.target.value)} />
          </label>
          <label className="mono">Target ROAS <b>{roas.toFixed(1)}x</b>
            <input type="range" min="2" max="8" step="0.5" value={roas} onChange={(e) => setRoas(+e.target.value)} />
          </label>
          <div className="out"><small className="mono">Projected monthly revenue</small><b>{inr(revenue)}</b></div>
          <a className="btn btn-orange" target="_blank" rel="noreferrer"
             href={wa(`Hi! I spend ${inr(spend)}/month on ads and want to reach ${roas}x ROAS. Can we talk?`)}>
            Plan this on WhatsApp <span>↗</span>
          </a>
        </Reveal>
      </div>
    </section>
  )
}

function Process() {
  return (
    <section className="dark sec" id="process">
      <Reveal><span className="label mono">( 04 ) Process</span><h2>How we grow you</h2></Reveal>
      <div className="steps">
        {PROCESS.map(([t, d], i) => (
          <Reveal key={t} delay={i * 90} className="step">
            <div className="dot mono">0{i + 1}</div>
            <h3>{t}</h3>
            <p>{d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Industries() {
  return (
    <section className="dark sec" id="industries">
      <Reveal><span className="label mono">( 05 ) Industries</span><h2>Who we serve</h2></Reveal>
      <div className="ind-grid">
        {INDUSTRIES.map((t, i) => (
          <Reveal key={t.name} delay={i * 60} className="ind">
            <img src={`/media/p${t.img}.jpg`} alt={t.name} loading="lazy" />
            <span className="mono">0{i + 1}</span>
            <div><h3>{t.name}</h3><p>{t.note}</p></div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Stack() {
  return (
    <section className="dark sec" id="stack">
      <Reveal><span className="label mono">( 06 ) Tech stack</span><h2>Tools we run on</h2></Reveal>
      <div className="tools">{TOOLS.map((t) => <div key={t} className="tool">{t}</div>)}</div>
      <div className="certs">{CERTS.map((c) => <span key={c} className="mono">✓ {c}</span>)}</div>
    </section>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="dark sec faq" id="faq">
      <Reveal><span className="label mono">( 07 ) FAQ</span><h2>Good questions</h2></Reveal>
      <div>
        {FAQ.map(([q, a], i) => (
          <div key={q} className={`q ${open === i ? 'open' : ''}`}>
            <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
              <span>{q}</span><i>+</i>
            </button>
            <div className="a"><p>{a}</p></div>
          </div>
        ))}
      </div>
    </section>
  )
}

function SeoText() {
  return (
    <section className="seo-text sec" aria-label="About our digital marketing services in India">
      <h2>Digital marketing agency in India for fashion, D2C and e-commerce brands</h2>
      <p>Grow With Us is a performance marketing agency in India led by Ankit Sharma, a software engineer turned brand builder who runs his own clothing brand, Italian Collar. We offer Meta ads management, Google ads, SEO services, social media marketing, WhatsApp marketing, email marketing, conversion rate optimization (CRO), Shopify development and analytics for fashion brands, Ayurveda and wellness brands, e-commerce stores and SaaS companies across Delhi, Mumbai, Bengaluru, Hyderabad, Pune, Kolkata and all of India.</p>
    </section>
  )
}

function Contact() {
  const [f, setF] = useState({ name: '', site: '', budget: '₹1L – ₹3L' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    window.open(wa(`Hi, I'm ${f.name}. Website: ${f.site}. Monthly ad budget: ${f.budget}. I'd like a free audit.`), '_blank')
  }
  return (
    <section className="cta" id="contact">
      <Reveal><h2>Ready<br />to grow?</h2></Reveal>
      <Reveal delay={100}>
        <form onSubmit={submit} className="form">
          <input required placeholder="Your name" value={f.name} onChange={set('name')} />
          <input required placeholder="Website or Instagram link" value={f.site} onChange={set('site')} />
          <select value={f.budget} onChange={set('budget')}>
            <option>Below ₹1L</option><option>₹1L – ₹3L</option><option>₹3L – ₹10L</option><option>₹10L+</option>
          </select>
          <button className="btn big" type="submit">Get free audit</button>
        </form>
        <p className="mono note">Reply within 2 hours · Mon–Sat · IST</p>
      </Reveal>
    </section>
  )
}

function Footer() {
  return (
    <footer className="mono">
      <span>© 2026 Grow With Us. Made in India 🇮🇳 · Stock footage by <a href="https://mixkit.co/license/" target="_blank" rel="noreferrer">Mixkit</a></span>
      <nav>
        <a href={`tel:${SITE.phone.replace(/\s/g, '')}`}>{SITE.phone}</a>
        <a href={wa('Hi! I want to grow my brand with you.')} target="_blank" rel="noreferrer">WhatsApp</a>
        <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
        <a href={SITE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a><a href="#">Instagram</a><a href="#">X</a>
      </nav>
    </footer>
  )
}

function useEffects() {
  useEffect(() => {
    const root = document.documentElement
    const fine = window.matchMedia('(pointer:fine)').matches
    const bar = document.querySelector('.progress')
    const dot = document.querySelector('.cursor')
    let tx = 0, ty = 0, cx = 0, cy = 0, raf
    const scroll = () => {
      const h = root.scrollHeight - innerHeight
      if (bar) bar.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`
    }
    const loop = () => {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2
      if (dot) dot.style.transform = `translate(${cx}px,${cy}px)`
      raf = requestAnimationFrame(loop)
    }
    const move = (e) => {
      root.style.setProperty('--mx', e.clientX + 'px'); root.style.setProperty('--my', e.clientY + 'px')
      tx = e.clientX; ty = e.clientY
      if (!fine) return
      const hot = e.target.closest?.('a,button,.tab,.svc,.clip')
      dot?.classList.toggle('big', !!hot)
      const m = e.target.closest?.('.btn,.nav-cta,.wa-float')
      document.querySelectorAll('[data-mag]').forEach((n) => { if (n !== m) { n.style.translate = ''; n.removeAttribute('data-mag') } })
      if (m) {
        const r = m.getBoundingClientRect()
        m.dataset.mag = '1'
        m.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.22}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`
      }
      const t = e.target.closest?.('.num-card,.bt,.step,.facts div,.tool')
      document.querySelectorAll('[data-tilt]').forEach((n) => { if (n !== t) { n.style.transform = ''; n.removeAttribute('data-tilt') } })
      if (t) {
        const r = t.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5
        t.dataset.tilt = '1'
        t.style.transform = `perspective(700px) rotateX(${-py * 10}deg) rotateY(${px * 12}deg) translateY(-4px)`
      }
    }
    addEventListener('scroll', scroll, { passive: true }); scroll()
    addEventListener('pointermove', move)
    if (fine) { raf = requestAnimationFrame(loop); document.body.classList.add('has-cursor') }
    return () => { removeEventListener('scroll', scroll); removeEventListener('pointermove', move); cancelAnimationFrame(raf) }
  }, [])
}

export default function App() {
  useEffects()
  return (
    <>
      <div className="progress" aria-hidden="true" />
      <div className="cursor" aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Stats />
        <About />
        <Reel />
        <Services />
        <Work />
        <Calculator />
        <Process />
        <Industries />
        <Stack />
        <Faq />
        <SeoText />
        <Contact />
      </main>
      <Footer />
      <a className="wa-float" target="_blank" rel="noreferrer" href={wa('Hi! I want to grow my brand with you.')} aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor"><path d="M16 3C9 3 3.4 8.6 3.4 15.5c0 2.4.7 4.7 1.9 6.6L3.3 29l7.1-1.9c1.8 1 3.8 1.5 5.9 1.5 7 0 12.6-5.6 12.6-12.5S23 3 16 3zm0 22.9c-1.9 0-3.700-.5-5.300-1.500l-.4-.2-4.200 1.100 1.100-4.100-.3-.4a10.300 10.300 0 0 1-1.600-5.500C5.300 9.800 10.100 5.200 16 5.200S26.700 9.800 26.700 15.500 21.900 25.900 16 25.900zm5.700-7.700c-.3-.2-1.900-.9-2.200-1s-.5-.2-.7.200-.8 1-1 1.200-.4.200-.7.100a8.500 8.500 0 0 1-4.200-3.700c-.3-.6.300-.5.900-1.700.1-.2 0-.4 0-.5l-1-2.300c-.2-.6-.5-.5-.7-.5h-.6a1.200 1.200 0 0 0-.9.400 3.700 3.700 0 0 0-1.100 2.700c0 1.600 1.200 3.200 1.300 3.400s2.300 3.500 5.600 4.900c2 .8 2.800.9 3.800.7.600-.1 1.900-.8 2.200-1.500s.3-1.400.2-1.500-.3-.2-.6-.4z" /></svg>
      </a>
    </>
  )
}
