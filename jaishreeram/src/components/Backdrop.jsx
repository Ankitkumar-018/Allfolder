import { motion } from 'framer-motion';
import { useMemo } from 'react';

const rnd = (i, n) => ((Math.sin(i * 91.7 + n * 13.3) + 1) / 2);

// आसमान, घूमता मंडल, गिरती पंखुड़ियाँ और नीचे अयोध्या का दृश्य
export default function Backdrop() {
  const petals = useMemo(() => Array.from({ length: 22 }, (_, i) => ({
    left: rnd(i, 1) * 100,
    size: 8 + rnd(i, 2) * 12,
    dur: 14 + rnd(i, 3) * 14,
    delay: -rnd(i, 4) * 24,
    drift: (rnd(i, 5) - 0.5) * 200,
    color: ['#ff9933', '#ffb347', '#ff6b81', '#ffd166'][i % 4],
  })), []);

  return (
    <div className="backdrop" aria-hidden="true">
      <motion.div className="mandala" animate={{ rotate: 360 }} transition={{ duration: 160, repeat: Infinity, ease: 'linear' }}>
        <Mandala />
      </motion.div>
      {petals.map((p, i) => (
        <motion.span
          key={i}
          className="petal"
          style={{ left: `${p.left}%`, width: p.size, height: p.size * 1.3, background: p.color }}
          initial={{ y: '-5vh', x: 0, rotate: 0 }}
          animate={{ y: '108vh', x: p.drift, rotate: 540 }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'linear' }}
        />
      ))}
      <Ayodhya />
    </div>
  );
}

function Mandala() {
  return (
    <svg viewBox="-200 -200 400 400" fill="none" stroke="#ffb347" strokeWidth="1">
      {[60, 95, 140, 190].map((r) => <circle key={r} r={r} />)}
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 15})`}>
          <path d="M0 -95 Q18 -120 0 -140 Q-18 -120 0 -95Z" />
          <path d="M0 -140 Q26 -170 0 -190 Q-26 -170 0 -140Z" />
          <circle cy="-77" r="5" />
        </g>
      ))}
    </svg>
  );
}

// शिखर, ध्वज और सरयू घाट — मौलिक SVG चित्र
function Ayodhya() {
  const shikhar = (x, w, h) => (
    <g transform={`translate(${x} 260)`}>
      <rect x={-w / 2} y={-h * 0.35} width={w} height={h * 0.35} />
      <path d={`M${-w * 0.42} ${-h * 0.35} Q${-w * 0.38} ${-h * 0.85} 0 ${-h} Q${w * 0.38} ${-h * 0.85} ${w * 0.42} ${-h * 0.35}Z`} />
      <ellipse cy={-h - 3} rx={w * 0.1} ry="5" />
      <rect x="-1" y={-h - 30} width="2" height="26" />
      <path className="flag" d={`M1 ${-h - 30} l22 6 l-22 8Z`} fill="#ff7a1a" />
    </g>
  );
  return (
    <svg className="skyline" viewBox="0 0 1200 320" preserveAspectRatio="xMidYMax slice">
      <g fill="#2a0b0d">
        {shikhar(90, 70, 110)}{shikhar(200, 100, 150)}{shikhar(330, 60, 90)}
        {shikhar(480, 110, 160)}{shikhar(600, 180, 225)}{shikhar(720, 110, 160)}
        {shikhar(880, 60, 95)}{shikhar(1000, 110, 140)}{shikhar(1120, 70, 105)}
        <rect y="240" width="1200" height="30" />
        <rect y="270" width="1200" height="8" opacity=".8" />
        <rect y="284" width="1200" height="36" opacity=".55" />
      </g>
      {Array.from({ length: 30 }, (_, i) => (
        <motion.ellipse
          key={i} cx={20 + i * 40} cy={274} rx="3" ry="5" fill="#ffcf5c"
          animate={{ opacity: [0.45, 1, 0.6, 0.95, 0.45], scaleY: [1, 1.3, 0.9, 1.2, 1] }}
          transition={{ duration: 1.6 + rnd(i, 7), repeat: Infinity }}
        />
      ))}
    </svg>
  );
}
