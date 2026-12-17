import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { habitAPI, progressAPI } from '../services/api';
import HabitCard from '../components/HabitCard';
import ProgressChart from '../components/ProgressChart';
import StreakDisplay from '../components/StreakDisplay';
import { getTodayDate } from '../utils/dateHelper';

const CATEGORIES = ['health', 'fitness', 'learning', 'productivity', 'mindfulness', 'social', 'other'];
const ICONS = ['🎯', '💪', '📚', '🧘', '🏃', '💧', '🍎', '😴', '✍️', '🎵', '🧹', '💊', '🚴', '🧠', '🌅', '🥗'];
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#ef4444'];

const defaultForm = { title: '', description: '', category: 'health', frequency: 'daily', icon: '🎯', color: '#6366f1' };

const HABIT_TIPS = [
  '💡 Tip: Start small — even 5 minutes a day builds momentum.',
  '💡 Tip: Attach your new habit to an existing one (habit stacking).',
  '💡 Tip: Track daily. Seeing your streak motivates you not to break it.',
  '💡 Tip: Celebrate small wins — they fuel long-term consistency.',
];

const HabitPage = () => {
  const [habits, setHabits] = useState([]);
  const [todayCompleted, setTodayCompleted] = useState(new Set());
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(defaultForm);
  const [editId, setEditId] = useState(null);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [tipIndex] = useState(() => Math.floor(Math.random() * HABIT_TIPS.length));

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchHabits = async () => {
    try {
      const [habitsRes, todayRes] = await Promise.all([habitAPI.getAll(), progressAPI.getTodayProgress()]);
      setHabits(habitsRes.data.data.habits);
      const ids = new Set(todayRes.data.data.progress.map((p) => p.habitId?._id || p.habitId));
      setTodayCompleted(ids);
    } catch { showToast('Failed to load habits', 'error'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchHabits(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await habitAPI.update(editId, form);
        showToast('Habit updated! ✅');
      } else {
        await habitAPI.create(form);
        showToast('New habit created! 🎯');
      }
      setForm(defaultForm);
      setEditId(null);
      setShowForm(false);
      fetchHabits();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save habit', 'error');
    }
  };

  const handleEdit = (habit) => {
    setForm({ title: habit.title, description: habit.description, category: habit.category, frequency: habit.frequency, icon: habit.icon, color: habit.color });
    setEditId(habit._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this habit and all its progress?')) return;
    try {
      await habitAPI.delete(id);
      showToast('Habit deleted');
      fetchHabits();
    } catch { showToast('Failed to delete', 'error'); }
  };

  const handleComplete = async (habitId) => {
    try {
      await progressAPI.markComplete({ habitId, date: getTodayDate() });
      setTodayCompleted((prev) => new Set([...prev, habitId]));
      showToast('Amazing! Habit completed! 🎉🔥');
      fetchHabits();
    } catch (err) {
      showToast(err.response?.data?.message || 'Already completed today!', 'error');
    }
  };

  const handleViewProgress = async (habit) => {
    if (selectedHabit?._id === habit._id) { setSelectedHabit(null); setProgress([]); return; }
    setSelectedHabit(habit);
    const res = await progressAPI.getHabitProgress(habit._id, 14);
    setProgress(res.data.data.progressRecords || []);
  };

  const maxStreak = habits.reduce((max, h) => Math.max(max, h.currentStreak), 0);
  const bestHabit = habits.find((h) => h.currentStreak === maxStreak);

  if (loading) return (
    <div style={styles.loadingScreen}>
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} style={styles.spinner} />
      <p style={{ color: '#94a3b8', marginTop: '14px' }}>Loading habits...</p>
    </div>
  );

  return (
    <div style={styles.page}>
      <div style={styles.bgGlow1} />
      <div style={styles.bgGlow2} />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -40, scale: 0.9 }}
            style={{ ...styles.toast, background: toast.type === 'error' ? 'rgba(239,68,68,0.9)' : 'rgba(16,185,129,0.9)' }}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <div style={styles.container}>
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={styles.pageHeader}>
          <div>
            <h1 style={styles.pageTitle}>My Habits ✅</h1>
            <p style={styles.pageSubtitle}>{habits.length} habits tracked • {todayCompleted.size} done today</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 8px 30px rgba(99,102,241,0.5)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setShowForm(!showForm); setForm(defaultForm); setEditId(null); }}
            style={styles.addBtn}
          >
            {showForm ? '✕ Cancel' : '+ New Habit'}
          </motion.button>
        </motion.div>

        {/* Tip Banner */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} style={styles.tipBanner}>
          {HABIT_TIPS[tipIndex]}
        </motion.div>

        {/* Streak Banner (if any streak > 0) */}
        {maxStreak > 0 && bestHabit && (
          <StreakDisplay currentStreak={maxStreak} longestStreak={bestHabit.longestStreak} label={bestHabit.title} />
        )}

        {/* CREATE/EDIT FORM */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              style={{ overflow: 'hidden' }}
            >
              <div style={styles.formCard}>
                <h3 style={styles.formTitle}>{editId ? '✏️ Edit Habit' : '🎯 Create New Habit'}</h3>

                <form onSubmit={handleSubmit} style={styles.form}>
                  <div style={styles.formGrid}>
                    <div style={styles.field}>
                      <label style={styles.label}>Habit Title *</label>
                      <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Morning Run, Read 30 min" required style={styles.input} />
                    </div>
                    <div style={styles.field}>
                      <label style={styles.label}>Category</label>
                      <select name="category" value={form.category} onChange={handleChange} style={styles.input}>
                        {CATEGORIES.map((c) => <option key={c} value={c} style={{ background: '#1a1a2e' }}>{c}</option>)}
                      </select>
                    </div>
                  </div>

                  <div style={styles.field}>
                    <label style={styles.label}>Description (optional)</label>
                    <input name="description" value={form.description} onChange={handleChange} placeholder="Why does this habit matter to you?" style={styles.input} />
                  </div>

                  <div style={styles.formGrid}>
                    <div style={styles.field}>
                      <label style={styles.label}>Frequency</label>
                      <select name="frequency" value={form.frequency} onChange={handleChange} style={styles.input}>
                        <option value="daily" style={{ background: '#1a1a2e' }}>📅 Daily</option>
                        <option value="weekly" style={{ background: '#1a1a2e' }}>📆 Weekly</option>
                      </select>
                    </div>
                    <div style={styles.field}>
                      <label style={styles.label}>Color</label>
                      <div style={styles.colorRow}>
                        {COLORS.map((c) => (
                          <motion.button
                            key={c}
                            type="button"
                            whileHover={{ scale: 1.2 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setForm({ ...form, color: c })}
                            style={{
                              ...styles.colorDot,
                              background: c,
                              boxShadow: form.color === c ? `0 0 0 3px rgba(255,255,255,0.5), 0 0 15px ${c}` : 'none',
                              transform: form.color === c ? 'scale(1.3)' : 'scale(1)',
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div style={styles.field}>
                    <label style={styles.label}>Pick an Icon</label>
                    <div style={styles.iconGrid}>
                      {ICONS.map((ic) => (
                        <motion.button
                          key={ic}
                          type="button"
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => setForm({ ...form, icon: ic })}
                          style={{
                            ...styles.iconPickBtn,
                            background: form.icon === ic ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.05)',
                            border: form.icon === ic ? '2px solid #6366f1' : '2px solid transparent',
                          }}
                        >
                          {ic}
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02, boxShadow: '0 8px 30px rgba(99,102,241,0.5)' }}
                    whileTap={{ scale: 0.97 }}
                    style={styles.submitBtn}
                  >
                    {editId ? '✅ Update Habit' : '🚀 Create Habit'}
                  </motion.button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Habits */}
        {!habits.length ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={styles.emptyState}>
            <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 3, repeat: Infinity }} style={{ fontSize: '72px' }}>🌱</motion.div>
            <h3 style={styles.emptyTitle}>No habits yet!</h3>
            <p style={styles.emptyDesc}>Create your first habit and start your journey to self-improvement.</p>
            <motion.button whileHover={{ scale: 1.05 }} onClick={() => setShowForm(true)} style={styles.emptyBtn}>
              + Create First Habit
            </motion.button>
          </motion.div>
        ) : (
          <div style={styles.habitsGrid}>
            {habits.map((habit, i) => (
              <motion.div
                key={habit._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <HabitCard
                  habit={habit}
                  completedToday={todayCompleted.has(habit._id)}
                  onComplete={handleComplete}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  onClick={() => handleViewProgress(habit)}
                  style={styles.progressToggleBtn}
                >
                  {selectedHabit?._id === habit._id ? '▲ Hide Chart' : '📊 View Progress Chart'}
                </motion.button>
                <AnimatePresence>
                  {selectedHabit?._id === habit._id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <ProgressChart progressRecords={progress} days={14} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: '100vh', background: '#0f0f1a', paddingBottom: '60px', position: 'relative', overflow: 'hidden' },
  bgGlow1: { position: 'fixed', top: '5%', right: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(60px)', pointerEvents: 'none' },
  bgGlow2: { position: 'fixed', bottom: '5%', left: '-5%', width: '300px', height: '300px', background: 'radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(50px)', pointerEvents: 'none' },
  loadingScreen: { display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#0f0f1a' },
  spinner: { width: '36px', height: '36px', border: '3px solid rgba(99,102,241,0.3)', borderTopColor: '#6366f1', borderRadius: '50%' },
  toast: {
    position: 'fixed', top: '80px', left: '50%', transform: 'translateX(-50%)',
    backdropFilter: 'blur(20px)', color: '#fff',
    padding: '12px 24px', borderRadius: '12px',
    fontSize: '14px', fontWeight: 700, zIndex: 9999,
    boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
  },
  container: { maxWidth: '900px', margin: '0 auto', padding: '24px 20px', position: 'relative', zIndex: 1 },
  pageHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  pageTitle: { fontSize: '26px', fontWeight: 900, color: '#f1f5f9', fontFamily: 'Poppins, sans-serif' },
  pageSubtitle: { color: '#64748b', fontSize: '13px', marginTop: '4px' },
  addBtn: {
    background: 'linear-gradient(135deg, #6366f1, #a855f7)',
    border: 'none', color: '#fff', padding: '10px 22px',
    borderRadius: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '14px',
    boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
  },
  tipBanner: {
    background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
    borderRadius: '12px', padding: '10px 16px',
    color: '#a5b4fc', fontSize: '13px', marginBottom: '20px', fontWeight: 500,
  },
  formCard: {
    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
    backdropFilter: 'blur(20px)', borderRadius: '20px', padding: '24px', marginBottom: '24px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
  },
  formTitle: { fontSize: '18px', fontWeight: 800, color: '#f1f5f9', marginBottom: '20px', fontFamily: 'Poppins, sans-serif' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.8px' },
  input: {
    padding: '10px 14px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', color: '#f1f5f9', fontSize: '14px',
    width: '100%', boxSizing: 'border-box',
  },
  colorRow: { display: 'flex', gap: '8px', alignItems: 'center', paddingTop: '4px' },
  colorDot: { width: '24px', height: '24px', borderRadius: '50%', border: 'none', cursor: 'pointer', transition: 'all 0.2s', flexShrink: 0 },
  iconGrid: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  iconPickBtn: { fontSize: '22px', padding: '6px 8px', borderRadius: '10px', cursor: 'pointer', transition: 'all 0.15s', lineHeight: 1 },
  submitBtn: {
    padding: '12px', background: 'linear-gradient(135deg, #6366f1, #a855f7)',
    border: 'none', borderRadius: '12px', color: '#fff',
    fontSize: '15px', fontWeight: 700, cursor: 'pointer',
    boxShadow: '0 4px 20px rgba(99,102,241,0.4)',
    fontFamily: 'Poppins, sans-serif',
  },
  emptyState: {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '24px', padding: '60px 40px', textAlign: 'center', marginTop: '20px',
  },
  emptyTitle: { fontSize: '22px', fontWeight: 800, color: '#f1f5f9', margin: '16px 0 8px', fontFamily: 'Poppins, sans-serif' },
  emptyDesc: { color: '#64748b', fontSize: '14px', lineHeight: 1.6 },
  emptyBtn: {
    marginTop: '20px', background: 'linear-gradient(135deg, #6366f1, #a855f7)',
    border: 'none', color: '#fff', padding: '12px 28px',
    borderRadius: '12px', cursor: 'pointer', fontWeight: 700, fontSize: '14px',
  },
  habitsGrid: { display: 'flex', flexDirection: 'column', gap: '16px' },
  progressToggleBtn: {
    background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer',
    fontSize: '12px', fontWeight: 600, padding: '6px 0 2px',
    display: 'block', width: '100%', textAlign: 'center',
  },
};

export default HabitPage;
