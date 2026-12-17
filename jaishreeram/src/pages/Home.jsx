import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { deities, paths } from '../data/content.js';
import { Card, Frame, Page, img } from '../components/ui.jsx';

export default function Home() {
  return (
    <Page>
      <section className="hero">
        <div>
          <motion.p className="hero-om" animate={{ scale: [1, 1.12, 1] }} transition={{ duration: 3, repeat: Infinity }}>ॐ</motion.p>
          <motion.h1 initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
            जय श्री राम
            <span>जय हनुमान</span>
          </motion.h1>
          <p className="hero-doha">
            पवन तनय संकट हरन, मंगल मूरति रूप ।<br />
            राम लखन सीता सहित, हृदय बसहु सुर भूप ॥
          </p>
          <div className="btn-row">
            <Link className="btn" to="/hanuman/chalisa">📿 हनुमान चालीसा पढ़ें</Link>
            <Link className="btn ghost" to="/ram/stuti">🌸 श्री राम स्तुति</Link>
          </div>
        </div>
        <Frame name="panchayatan" alt="श्री राम पंचायतन — राजा रवि वर्मा" className="hero-art" />
      </section>

      <section className="split">
        {Object.entries(deities).map(([id, d], i) => (
          <motion.div key={id} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15 }} whileHover={{ scale: 1.02 }}>
            <Link to={`/${id}`} className="deity" style={{ '--bg': img(d.cover) ? `url(.${img(d.cover)})` : 'none', '--accent': d.accent }}>
              {img(d.cover) && <img src={img(d.cover)} alt="" />}
              <div>
                <h2>{d.name}</h2>
                <p>{d.intro}</p>
                <b>{d.jaikara} →</b>
              </div>
            </Link>
          </motion.div>
        ))}
      </section>

      <h2 className="section-title">लोकप्रिय पाठ</h2>
      <section className="grid">
        {[['hanuman', 0], ['hanuman', 1], ['hanuman', 2], ['ram', 0], ['ram', 2], ['ram', 4]].map(([g, n], i) => {
          const p = paths[g][n];
          return <Card key={p.title} index={i} to={`/${g}/${p.slug}`} icon={p.icon} title={p.title} desc={p.desc} />;
        })}
      </section>

      <section className="ayodhya-band">
        <h2>अयोध्या धाम</h2>
        <p>सरयू के तट पर बसी प्रभु श्री राम की जन्मभूमि — सप्त मोक्षदायिनी पुरियों में पहली।</p>
        <p className="shlok">अयोध्या मथुरा माया काशी काञ्ची अवन्तिका ।<br />पुरी द्वारावती चैव सप्तैता मोक्षदायिकाः ॥</p>
        <Link className="btn" to="/ayodhya">अयोध्या के दर्शन करें</Link>
      </section>
    </Page>
  );
}
