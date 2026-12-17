import { motion } from 'framer-motion';
import { deities, fayde, mantras, vidhi } from '../data/content.js';
import { Heading, Page } from '../components/ui.jsx';

const reveal = (i) => ({
  initial: { opacity: 0, x: -30 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true },
  transition: { delay: (i % 4) * 0.08 },
});

export function Mantras({ god }) {
  return (
    <Page className="reader">
      <Heading sub="शांत मन से, शुद्ध उच्चारण के साथ जपें">{deities[god].name} के मंत्र</Heading>
      {mantras[god].map((m, i) => (
        <motion.div className="panel center" key={m.name} {...reveal(i)}>
          <h3>{m.name}</h3>
          <p className="mantra">{m.text}</p>
          <p className="arth">{m.arth}</p>
        </motion.div>
      ))}
    </Page>
  );
}

export function Fayde({ god }) {
  return (
    <Page className="reader">
      <Heading sub="पाठ की अपनी पंक्तियाँ क्या कहती हैं">पाठ के फ़ायदे</Heading>
      {fayde[god].map((f, i) => (
        <motion.div className="panel" key={f.line} {...reveal(i)}>
          <p className="mantra">{f.line}</p>
          <p>{f.text}</p>
          <small>— {f.src}</small>
        </motion.div>
      ))}
      <p className="disclaimer">
        ये फल धार्मिक ग्रंथों और आस्था पर आधारित मान्यताएँ हैं, कोई वैज्ञानिक दावा नहीं। भक्ति से मन को शांति और
        साहस मिल सकता है, पर बीमारी में डॉक्टर का इलाज ज़रूर लें।
      </p>
    </Page>
  );
}

export function Vidhi({ god }) {
  const v = vidhi[god];
  return (
    <Page className="reader">
      <Heading sub="सामान्य पारंपरिक विधि">पढ़ने की विधि</Heading>
      <ol className="steps">
        {v.steps.map(([title, text], i) => (
          <motion.li className="panel" key={title} {...reveal(i)}>
            <span className="num">{i + 1}</span>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </motion.li>
        ))}
      </ol>
      <div className="panel">
        <h3>कब पढ़ें</h3>
        <ul>{v.when.map((w) => <li key={w}>{w}</li>)}</ul>
      </div>
      <p className="disclaimer">{v.note}</p>
    </Page>
  );
}
