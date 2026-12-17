import { deities, paths } from '../data/content.js';
import { Card, Frame, Heading, Page } from '../components/ui.jsx';

export default function Section({ god }) {
  const d = deities[god];
  const extra = [
    { slug: 'mantra', icon: '🕉️', title: 'मंत्र', desc: 'प्रमुख मंत्र और श्लोक, अर्थ सहित' },
    { slug: 'fayde', icon: '✨', title: 'पाठ के फ़ायदे', desc: 'पाठ में क्या फल बताया गया है' },
    { slug: 'vidhi', icon: '🙏', title: 'पढ़ने की विधि', desc: 'कब, कैसे और किस भाव से पढ़ें' },
  ];
  return (
    <Page>
      <Heading sub={d.intro}>{d.name}</Heading>
      <Frame name={d.cover} alt={d.name} className="section-art" />
      <section className="grid">
        {[...paths[god], ...extra].map((p, i) => (
          <Card key={p.slug} index={i} to={`/${god}/${p.slug}`} icon={p.icon} title={p.title} desc={p.desc} />
        ))}
      </section>
    </Page>
  );
}
