import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import images from '../data/images.json';
import { Frame, Heading, Page, img } from '../components/ui.jsx';

const MALA = 108;
const NAMES = ['श्री राम', 'जय हनुमान', 'सीताराम', 'ॐ हं हनुमते नमः'];

export function Jaap() {
  const [count, setCount] = useState(() => Number(localStorage.getItem('jaap')) || 0);
  const [name, setName] = useState(NAMES[0]);
  useEffect(() => localStorage.setItem('jaap', count), [count]);
  const bead = count % MALA;
  const done = Math.floor(count / MALA);

  return (
    <Page className="reader">
      <Heading sub="हर स्पर्श पर एक जप — 108 की एक माला">जप माला</Heading>
      <div className="chips">
        {NAMES.map((n) => <button key={n} className={n === name ? 'on' : ''} onClick={() => setName(n)}>{n}</button>)}
      </div>
      <motion.button className="mala" whileTap={{ scale: 0.95 }} onClick={() => setCount((c) => c + 1)} aria-label="जप करें">
        <svg viewBox="-160 -160 320 320">
          {Array.from({ length: MALA }, (_, i) => {
            const a = (i / MALA) * Math.PI * 2 - Math.PI / 2;
            return <circle key={i} cx={Math.cos(a) * 148} cy={Math.sin(a) * 148} r="3.6" fill={i < bead ? '#ffcf5c' : '#9a4a34'} />;
          })}
        </svg>
        <span>
          <AnimatePresence mode="popLayout">
            <motion.b key={count} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }}>{bead}</motion.b>
          </AnimatePresence>
          <em>{name}</em>
        </span>
      </motion.button>
      <p className="center">पूरी हुई मालाएँ: <b>{done}</b> · कुल जप: <b>{count}</b></p>
      <div className="center"><button className="btn ghost" onClick={() => setCount(0)}>फिर से शुरू करें</button></div>
    </Page>
  );
}

export function Ayodhya() {
  const photos = ['mandir', 'shikhar', 'sarayu', 'panchayatan', 'dhanush', 'surya', 'hanumanram', 'yuddh', 'hanuman'].filter((k) => images[k]);
  return (
    <Page>
      <Heading sub="प्रभु श्री राम की नगरी और रामकथा के चित्र">अयोध्या दर्शन</Heading>
      <div className="panel center narrow">
        <p>अयोध्या उत्तर प्रदेश में सरयू नदी के तट पर बसी है। 22 जनवरी 2024 को श्री राम जन्मभूमि मंदिर में रामलला की प्राण-प्रतिष्ठा हुई।</p>
        <p>प्रमुख दर्शन: श्री राम जन्मभूमि मंदिर · हनुमान गढ़ी · कनक भवन · राम की पैड़ी · सरयू घाट</p>
      </div>
      <div className="gallery">
        {photos.map((k, i) => (
          <motion.div key={k} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: (i % 3) * 0.1 }} whileHover={{ scale: 1.03 }}>
            <img src={img(k)} alt={images[k].caption} loading="lazy" />
            <p>{images[k].caption}</p>
          </motion.div>
        ))}
      </div>
    </Page>
  );
}

export function Credits() {
  return (
    <Page className="reader">
      <Heading>स्रोत और आभार</Heading>
      <div className="panel">
        <h3>पाठ</h3>
        <p>
          पाठ मुख्यतः BhaktiBharat.com से लिया गया है और स्पष्ट टंकण-त्रुटियाँ सुधारी गई हैं। कुछ पाठों का मिलान Amar Ujala,
          Bharat Discovery, HinduPad, JaiSitaRam और Mantra.tips से किया गया। भावार्थ सरल भाषा में अलग से लिखा गया है।
        </p>
        <p>
          अलग-अलग प्रकाशनों में पाठभेद मिलते हैं (जैसे "शंकर सुवन" / "शंकर स्वयं")। नित्य पाठ के लिए गीताप्रेस की पुस्तक
          या अपनी परंपरा के पाठ को प्रमाण मानें।
        </p>
      </div>
      <div className="panel">
        <h3>चित्र (Wikimedia Commons)</h3>
        <ul>
          {Object.entries(images).map(([k, m]) => (
            <li key={k}>
              <a href={m.page} target="_blank" rel="noreferrer">{m.caption}</a> — {m.artist || 'अज्ञात'} · {m.license}
            </li>
          ))}
        </ul>
      </div>
      {img('panchayatan') && <Frame name="panchayatan" alt="श्री राम पंचायतन" className="reader-art" />}
    </Page>
  );
}
