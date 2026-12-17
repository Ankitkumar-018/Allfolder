import { motion, useScroll, useSpring } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import AudioBar from '../components/AudioBar.jsx';
import { deities, paths, texts } from '../data/content.js';
import { Frame, Heading, Page } from '../components/ui.jsx';

export default function Reader({ god }) {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const list = paths[god];
  const i = list.findIndex((p) => p.slug === slug);
  const [size, setSize] = useState(() => Number(localStorage.getItem('size')) || 22);
  const [showArth, setShowArth] = useState(false);
  const [current, setCurrent] = useState(-1);
  const nowRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  const path = list[i];
  // सभी पंक्तियाँ एक सूची में (समय सेट करने और highlight के लिए)
  const lines = useMemo(() => (path ? texts[path.key].flatMap((s) => s.verses.flat()) : []), [path]);

  useEffect(() => {
    nowRef.current?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [current]);

  if (i < 0) return <Navigate to={`/${god}`} replace />;
  const prev = list[i - 1];
  const next = list[i + 1];

  const resize = (delta) => {
    const value = Math.min(36, Math.max(16, size + delta));
    setSize(value);
    localStorage.setItem('size', value);
  };

  let n = 0; // भावार्थ का क्रमांक
  let li = 0; // पंक्ति का क्रमांक
  return (
    <Page className="reader">
      <motion.div className="progress" style={{ scaleX: progress }} />
      <Link to={`/${god}`} className="back">← {deities[god].name}</Link>
      <Heading sub={`रचयिता / स्रोत: ${path.by}`}>{path.title}</Heading>
      <Frame name={path.image} alt={path.title} className="reader-art" />

      <AudioBar audioKey={`${god}-${slug}`} lines={lines} onLine={setCurrent} autoplay={params.get('play') === '1'} />

      <div className="toolbar">
        <button onClick={() => resize(-2)} aria-label="अक्षर छोटे करें">अ−</button>
        <button onClick={() => resize(2)} aria-label="अक्षर बड़े करें">अ+</button>
        {path.arth && (
          <button className={showArth ? 'on' : ''} onClick={() => setShowArth((v) => !v)} aria-pressed={showArth}>
            {showArth ? 'भावार्थ छिपाएँ' : 'भावार्थ दिखाएँ'}
          </button>
        )}
      </div>

      <article className="paath" style={{ fontSize: size }}>
        {texts[path.key].map((section, s) => {
          let chaupai = 0;
          return (
            <section key={s}>
              <h2>॥ {section.title} ॥</h2>
              {section.verses.map((verse, v) => {
                const arth = path.arth?.[n++];
                if (section.title === 'चौपाई') chaupai++;
                return (
                  <motion.div
                    className="verse"
                    key={v}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '0px 0px -40px' }}
                  >
                    {path.key === 'chalisa' && section.title === 'चौपाई' && <span className="num">{chaupai}</span>}
                    {verse.map((line) => {
                      const idx = li++;
                      const now = idx === current;
                      return <p key={idx} ref={now ? nowRef : null} className={now ? 'now' : ''}>{line}</p>;
                    })}
                    {showArth && arth && <p className="arth">{arth}</p>}
                  </motion.div>
                );
              })}
            </section>
          );
        })}
        <div className="end">॥ {deities[god].jaikara} ॥</div>
      </article>

      <nav className="pager">
        {prev ? <Link to={`/${god}/${prev.slug}`}>← {prev.title}</Link> : <span />}
        {next ? <Link to={`/${god}/${next.slug}`}>{next.title} →</Link> : <span />}
      </nav>
    </Page>
  );
}
