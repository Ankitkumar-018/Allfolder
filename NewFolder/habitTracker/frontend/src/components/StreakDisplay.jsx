import React from 'react';
import { motion } from 'framer-motion';

const StreakDisplay = ({ currentStreak, longestStreak, label = '' }) => {
  const flames = currentStreak >= 30 ? '🔥🔥🔥' : currentStreak >= 14 ? '🔥🔥' : '🔥';
  const milestone = currentStreak >= 30 ? '🏆 Legend!' : currentStreak >= 21 ? '⚡ On Fire!' : currentStreak >= 14 ? '💪 2 Weeks!' : currentStreak >= 7 ? '🌟 1 Week!' : currentStreak >= 3 ? '🎯 Building!' : '🌱 Starting!';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02 }}
      style={styles.container}
    >
      {/* Background shimmer */}
      <div style={styles.shimmer} />

      <div style={styles.left}>
        <motion.div
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={styles.flames}
        >
          {flames}
        </motion.div>
        <div>
          <motion.div
            key={currentStreak}
            initial={{ scale: 1.5, color: '#fbbf24' }}
            animate={{ scale: 1, color: '#fff' }}
            style={styles.streakNum}
          >
            {currentStreak}
          </motion.div>
          <div style={styles.streakLabel}>day{currentStreak !== 1 ? 's' : ''} streak</div>
          {label && <div style={styles.habitLabel}>{label}</div>}
        </div>
      </div>

      <div style={styles.right}>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={styles.milestoneBadge}
        >
          {milestone}
        </motion.div>
        <div style={styles.bestBox}>
          <span style={styles.bestStar}>⭐</span>
          <div>
            <div style={styles.bestNum}>{longestStreak}</div>
            <div style={styles.bestLabel}>Personal Best</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const styles = {
  container: {
    background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4c1d95 100%)',
    border: '1px solid rgba(99,102,241,0.4)',
    borderRadius: '20px',
    padding: '20px 24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 8px 32px rgba(99,102,241,0.3)',
    marginBottom: '20px',
  },
  shimmer: {
    position: 'absolute', inset: 0,
    background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.05) 50%, transparent 60%)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 3s infinite',
    pointerEvents: 'none',
  },
  left: { display: 'flex', alignItems: 'center', gap: '16px', position: 'relative', zIndex: 1 },
  flames: { fontSize: '32px' },
  streakNum: { fontSize: '52px', fontWeight: 900, lineHeight: 1, fontFamily: 'Poppins, sans-serif', color: '#fff' },
  streakLabel: { fontSize: '13px', color: 'rgba(255,255,255,0.7)', fontWeight: 500, marginTop: '2px' },
  habitLabel: { fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginTop: '2px' },
  right: { display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'flex-end', position: 'relative', zIndex: 1 },
  milestoneBadge: {
    background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)',
    border: '1px solid rgba(255,255,255,0.2)',
    color: '#fff', padding: '5px 14px', borderRadius: '20px',
    fontSize: '12px', fontWeight: 700,
  },
  bestBox: {
    display: 'flex', alignItems: 'center', gap: '10px',
    background: 'rgba(0,0,0,0.25)', backdropFilter: 'blur(6px)',
    border: '1px solid rgba(255,255,255,0.1)',
    padding: '10px 16px', borderRadius: '14px',
  },
  bestStar: { fontSize: '22px' },
  bestNum: { fontSize: '24px', fontWeight: 800, color: '#fbbf24', lineHeight: 1, fontFamily: 'Poppins, sans-serif' },
  bestLabel: { fontSize: '10px', color: 'rgba(255,255,255,0.5)', fontWeight: 500, marginTop: '2px' },
};

export default StreakDisplay;
