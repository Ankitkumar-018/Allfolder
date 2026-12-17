import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Backdrop from './components/Backdrop.jsx';
import Home from './pages/Home.jsx';
import Section from './pages/Section.jsx';
import Reader from './pages/Reader.jsx';
import { Fayde, Mantras, Vidhi } from './pages/Info.jsx';
import { Ayodhya, Credits, Jaap } from './pages/Extras.jsx';
import VoiceTest from './pages/VoiceTest.jsx';
import Aaj from './pages/Aaj.jsx';

const NAV = [['/', 'मुखपृष्ठ'], ['/aaj', '📅 आज का पाठ'], ['/hanuman', 'हनुमान जी'], ['/ram', 'श्री राम'], ['/jaap', 'जप माला'], ['/ayodhya', 'अयोध्या'], ['/awaaz', '🎙️ आवाज़']];

export default function App() {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  return (
    <MotionConfig reducedMotion="user">
      <Backdrop />
      <nav className="navbar">
        <Link to="/" className="brand">🚩 श्री राम दरबार</Link>
        <button className="menu" onClick={() => setOpen((v) => !v)} aria-label="मेन्यू" aria-expanded={open}>☰</button>
        <div className={`links ${open ? 'open' : ''}`}>
          {NAV.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)}>{label}</NavLink>
          ))}
        </div>
      </nav>

      <AnimatePresence mode="wait" onExitComplete={() => window.scrollTo(0, 0)}>
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          {['hanuman', 'ram'].flatMap((god) => [
            <Route key={god} path={`/${god}`} element={<Section god={god} />} />,
            <Route key={`${god}-m`} path={`/${god}/mantra`} element={<Mantras god={god} />} />,
            <Route key={`${god}-f`} path={`/${god}/fayde`} element={<Fayde god={god} />} />,
            <Route key={`${god}-v`} path={`/${god}/vidhi`} element={<Vidhi god={god} />} />,
            <Route key={`${god}-r`} path={`/${god}/:slug`} element={<Reader key={god} god={god} />} />,
          ])}
          <Route path="/aaj" element={<Aaj />} />
          <Route path="/jaap" element={<Jaap />} />
          <Route path="/ayodhya" element={<Ayodhya />} />
          <Route path="/awaaz" element={<VoiceTest />} />
          <Route path="/credits" element={<Credits />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>

      <footer>
        <p>सियावर रामचन्द्र की जय · पवनसुत हनुमान की जय</p>
        <Link to="/credits">स्रोत और चित्र-आभार</Link>
      </footer>
    </MotionConfig>
  );
}
