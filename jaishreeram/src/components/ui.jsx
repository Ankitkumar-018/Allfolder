import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import images from '../data/images.json';

export const img = (key) => (images[key] ? `./img/${key}.jpg` : null);

export function Page({ children, className = '' }) {
  return (
    <motion.main
      className={`page ${className}`}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.35 }}
    >
      {children}
    </motion.main>
  );
}

export function Frame({ name, alt, className = '' }) {
  if (!img(name)) return null;
  return (
    <motion.figure
      className={`frame ${className}`}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.7 }}
    >
      <img
        src={img(name)}
        alt={alt}
        onLoad={(e) => e.target.parentNode.classList.toggle('wide', e.target.naturalWidth > e.target.naturalHeight)}
      />
    </motion.figure>
  );
}

export function Card({ to, icon, title, desc, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.07 }}
      whileHover={{ y: -8, scale: 1.02 }}
    >
      <Link to={to} className="card">
        <span className="card-icon">{icon}</span>
        <h3>{title}</h3>
        <p>{desc}</p>
        <span className="card-go">खोलें →</span>
      </Link>
    </motion.div>
  );
}

export function Heading({ children, sub }) {
  return (
    <header className="heading">
      <motion.h1 initial={{ letterSpacing: '0.12em', opacity: 0 }} animate={{ letterSpacing: '0em', opacity: 1 }} transition={{ duration: 0.8 }}>
        {children}
      </motion.h1>
      <div className="divider">❁ ॐ ❁</div>
      {sub && <p>{sub}</p>}
    </header>
  );
}
