import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { VOICES } from '../components/AudioBar.jsx';
import { Heading, Page } from '../components/ui.jsx';
import { deities, mantras, paths } from '../data/content.js';

// तारीख़ को स्थानीय समय में पढ़ते हैं (UTC से दिन खिसकने की गड़बड़ी से बचने के लिए)
const parse = (value) => {
  const [y, m, d] = value.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const long = new Intl.DateTimeFormat('hi-IN', { day: 'numeric', month: 'long', year: 'numeric' });
const weekday = new Intl.DateTimeFormat('hi-IN', { weekday: 'long' });

const OPTIONS = [
  ...paths.hanuman.map((p) => ({ id: `hanuman/${p.slug}`, label: `हनुमान जी — ${p.title}`, title: p.title, god: 'hanuman' })),
  ...paths.ram.map((p) => ({ id: `ram/${p.slug}`, label: `श्री राम — ${p.title}`, title: p.title, god: 'ram' })),
  ...Object.keys(mantras).map((g) => ({ id: `${g}/mantra`, label: `${deities[g].name} — मंत्र`, title: 'मंत्र', god: g })),
];

export default function Aaj() {
  const navigate = useNavigate();
  const [date, setDate] = useState('');
  const [choice, setChoice] = useState('hanuman/chalisa');
  const option = OPTIONS.find((o) => o.id === choice);
  const valid = date && !Number.isNaN(parse(date).getTime());
  const d = valid ? parse(date) : null;
  const day = d && weekday.format(d);
  const hanumanDay = d && [2, 6].includes(d.getDay()); // मंगलवार, शनिवार
  const hasAudio = !option.id.endsWith('mantra');

  const start = (voice) => {
    if (voice) localStorage.setItem('voice', voice);
    navigate(`/${option.id}${hasAudio && voice ? `?voice=${voice}&play=1` : ''}`);
  };

  return (
    <Page className="reader">
      <Heading sub="तारीख़ चुनें, पाठ चुनें और शुरू करें">आज का पाठ</Heading>

      <div className="panel aaj">
        <label>
          📅 तारीख़
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <button className="btn ghost" onClick={() => setDate(today())}>आज की तारीख़</button>
        <label>
          🕉️ कौन सा पाठ?
          <select value={choice} onChange={(e) => setChoice(e.target.value)}>
            {OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </label>
      </div>

      <AnimatePresence mode="wait">
        {valid && (
          <motion.div
            key={`${date}-${choice}`}
            className="panel center greet"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="greet-day">आज {long.format(d)}, {day} है 🙏</p>
            <p className="mantra">चलिए {option.title} का पाठ शुरू करते हैं</p>
            {hanumanDay && option.god === 'hanuman' && <p className="arth">{day} हनुमान जी का विशेष दिन माना जाता है।</p>}

            {hasAudio ? (
              <>
                <p>अपनी आवाज़ में सुनें</p>
                <div className="btn-row center-row">
                  {VOICES.map((v) => <button key={v.id} className="btn" onClick={() => start(v.id)}>{v.label}</button>)}
                </div>
                <button className="btn ghost" onClick={() => start(null)}>सिर्फ़ पढ़ना है (बिना आवाज़)</button>
              </>
            ) : (
              <button className="btn" onClick={() => start(null)}>मंत्र खोलें</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}
