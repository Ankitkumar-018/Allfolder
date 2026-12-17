import React from 'react';
import { motion } from 'framer-motion';

const CATEGORY_STYLES = {
  health:       { color: '#10b981', bg: 'rgba(16,185,129,0.12)',  glow: 'rgba(16,185,129,0.2)'  },
  fitness:      { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  glow: 'rgba(245,158,11,0.2)'  },
  learning:     { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)',  glow: 'rgba(59,130,246,0.2)'  },
  productivity: { color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', glow: 'rgba(139,92,246,0.2)'  },
  mindfulness:  { color: '#ec4899', bg: 'rgba(236,72,153,0.12)', glow: 'rgba(236,72,153,0.2)'  },
  social:       { color: '#06b6d4', bg: 'rgba(6,182,212,0.12)',   glow: 'rgba(6,182,212,0.2)'   },
  other:        { color: '#818cf8', bg: 'rgba(129,140,248,0.12)', glow: 'rgba(129,140,248,0.2)' },
};

const HabitCard = ({ habit, onComplete, onEdit, onDelete, completedToday }) => {
  const cs = CATEGORY_STYLES[habit.category] || CATEGORY_STYLES.other;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, boxShadow: `0 20px 40px ${cs.glow}` }}
      transition={{ duration: 0.3 }}
      style={{
        ...styles.card,
        borderTop: `3px solid ${cs.color}`,
        boxShadow: completedToday ? `0 4px 20px ${cs.glow}` : '0 4px 20px rgba(0,0,0,0.2)',
        opacity: completedToday ? 0.85 : 1,
      }}
    >
      {/* Completed overlay shimmer */}
      {completedToday && (
        <div style={styles.completedShimmer} />
      )}

      {/* Top Row */}
      <div style={styles.topRow}>
        <div style={styles.titleSection}>
          <motion.div
            whileHover={{ rotate: [0, -10, 10, 0] }}
            transition={{ duration: 0.5 }}
            style={{ ...styles.iconBox, background: cs.bg, boxShadow: `0 4px 15px ${cs.glow}` }}
          >
            <span style={styles.icon}>{habit.icon || '🎯'}</span>
          </motion.div>
          <div>
            <h3 style={styles.title}>{habit.title}</h3>
            <span style={{ ...styles.categoryTag, background: cs.bg, color: cs.color }}>
              {habit.category}
            </span>
          </div>
        </div>

        <div style={styles.actionsRow}>
          <motion.button
            whileHover={{ scale: 1.2, rotate: 10 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onEdit(habit)}
            style={styles.iconBtn}
            title="Edit"
          >
            ✏️
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.2, rotate: -10 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onDelete(habit._id)}
            style={{ ...styles.iconBtn, ...styles.deleteIconBtn }}
            title="Delete"
          >
            🗑️
          </motion.button>
        </div>
      </div>

      {/* Description */}
      {habit.description && (
        <p style={styles.description}>{habit.description}</p>
      )}

      {/* Stats Row */}
      <div style={styles.statsRow}>
        {[
          { icon: '🔥', value: habit.currentStreak, label: 'Current' },
          { icon: '⭐', value: habit.longestStreak, label: 'Best' },
          { icon: '✅', value: habit.totalCompletions, label: 'Total' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            whileHover={{ scale: 1.05 }}
            style={{ ...styles.statBox, background: cs.bg, border: `1px solid ${cs.color}30` }}
          >
            <span style={styles.statIcon}>{stat.icon}</span>
            <motion.span
              key={stat.value}
              initial={{ scale: 1.3, color: cs.color }}
              animate={{ scale: 1, color: '#f1f5f9' }}
              style={styles.statValue}
            >
              {stat.value}
            </motion.span>
            <span style={styles.statLabel}>{stat.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Frequency badge */}
      <div style={styles.freqRow}>
        <span style={styles.freqBadge}>
          🔄 {habit.frequency === 'daily' ? 'Daily' : 'Weekly'}
        </span>
        {habit.currentStreak >= 7 && (
          <motion.span
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            style={styles.mileStoneBadge}
          >
            🏆 {habit.currentStreak >= 30 ? '30-day warrior!' : habit.currentStreak >= 14 ? '2-week streak!' : '7-day streak!'}
          </motion.span>
        )}
      </div>

      {/* Complete Button */}
      <motion.button
        whileHover={!completedToday ? { scale: 1.02, boxShadow: `0 8px 25px ${cs.glow}` } : {}}
        whileTap={!completedToday ? { scale: 0.97 } : {}}
        onClick={() => !completedToday && onComplete(habit._id)}
        disabled={completedToday}
        style={{
          ...styles.completeBtn,
          background: completedToday
            ? 'linear-gradient(135deg, #10b981, #059669)'
            : `linear-gradient(135deg, ${cs.color}, ${cs.color}cc)`,
          cursor: completedToday ? 'default' : 'pointer',
          boxShadow: completedToday ? `0 4px 15px rgba(16,185,129,0.4)` : `0 4px 15px ${cs.glow}`,
        }}
      >
        {completedToday ? (
          <span style={styles.btnContent}>
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            >
              🎉
            </motion.span>
            Completed Today!
          </span>
        ) : (
          <span style={styles.btnContent}>🎯 Mark as Complete</span>
        )}
      </motion.button>
    </motion.div>
  );
};

const styles = {
  card: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    backdropFilter: 'blur(10px)',
    borderRadius: '20px',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
    transition: 'all 0.3s ease',
  },
  completedShimmer: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(135deg, transparent 0%, rgba(16,185,129,0.05) 50%, transparent 100%)',
    pointerEvents: 'none',
  },
  topRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' },
  titleSection: { display: 'flex', alignItems: 'center', gap: '12px' },
  iconBox: { width: '48px', height: '48px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  icon: { fontSize: '24px' },
  title: { fontSize: '16px', fontWeight: 700, color: '#f1f5f9', margin: '0 0 4px' },
  categoryTag: {
    fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '8px',
    textTransform: 'uppercase', letterSpacing: '0.6px',
  },
  actionsRow: { display: 'flex', gap: '4px' },
  iconBtn: { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '6px 8px', cursor: 'pointer', fontSize: '15px' },
  deleteIconBtn: {},
  description: { color: '#64748b', fontSize: '13px', margin: '0 0 14px', lineHeight: 1.5 },
  statsRow: { display: 'flex', gap: '8px', marginBottom: '12px' },
  statBox: {
    flex: 1, padding: '10px 8px', borderRadius: '12px',
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px',
  },
  statIcon: { fontSize: '16px' },
  statValue: { fontSize: '18px', fontWeight: 800, fontFamily: 'Poppins, sans-serif' },
  statLabel: { fontSize: '9px', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' },
  freqRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' },
  freqBadge: {
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    color: '#94a3b8', fontSize: '11px', fontWeight: 600, padding: '4px 10px', borderRadius: '8px',
  },
  mileStoneBadge: {
    background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)',
    color: '#fbbf24', fontSize: '11px', fontWeight: 700, padding: '4px 10px', borderRadius: '8px',
  },
  completeBtn: {
    width: '100%', padding: '12px', border: 'none', borderRadius: '12px',
    color: '#fff', fontSize: '14px', fontWeight: 700, fontFamily: 'Poppins, sans-serif',
    transition: 'all 0.2s',
  },
  btnContent: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' },
};

export default HabitCard;
