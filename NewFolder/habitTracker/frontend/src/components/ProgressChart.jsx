import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getLastNDays, getDayLabel } from '../utils/dateHelper';

const ProgressChart = ({ progressRecords = [], days = 14 }) => {
  const lastNDays = getLastNDays(days);
  const completedDates = new Set(progressRecords.filter((p) => p.status === 'completed').map((p) => p.date));

  const chartData = lastNDays.map((date) => ({
    date,
    label: getDayLabel(date),
    completed: completedDates.has(date) ? 1 : 0,
  }));

  const totalCompleted = chartData.filter((d) => d.completed).length;
  const rate = Math.round((totalCompleted / days) * 100);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) {
      return (
        <div style={styles.tooltip}>
          <p style={{ fontWeight: 700, marginBottom: '4px', color: '#f1f5f9', fontSize: '12px' }}>{label}</p>
          <p style={{ color: payload[0].value ? '#10b981' : '#64748b', fontSize: '12px' }}>
            {payload[0].value ? '✅ Completed' : '○ Missed'}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      style={styles.container}
    >
      <div style={styles.header}>
        <div>
          <h4 style={styles.title}>Activity — Last {days} Days</h4>
          <p style={styles.subtitle}>{totalCompleted} of {days} days completed</p>
        </div>
        <div style={styles.rateBadge}>
          <span style={{ fontSize: '16px' }}>{rate >= 80 ? '🔥' : rate >= 50 ? '📈' : '🌱'}</span>
          <span style={{ fontSize: '18px', fontWeight: 800, color: rate >= 80 ? '#10b981' : rate >= 50 ? '#f59e0b' : '#64748b', fontFamily: 'Poppins, sans-serif' }}>{rate}%</span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={120}>
        <BarChart data={chartData} margin={{ top: 5, right: 4, left: -28, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 1]} tick={false} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
          <Bar dataKey="completed" radius={[5, 5, 0, 0]} maxBarSize={24}>
            {chartData.map((entry, i) => (
              <Cell key={i} fill={entry.completed ? 'url(#barGrad)' : 'rgba(255,255,255,0.06)'} />
            ))}
          </Bar>
          <defs>
            <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
          </defs>
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

const styles = {
  container: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px', padding: '16px 18px',
    marginTop: '8px',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' },
  title: { fontSize: '13px', fontWeight: 700, color: '#e2e8f0', margin: 0 },
  subtitle: { fontSize: '11px', color: '#64748b', marginTop: '3px' },
  rateBadge: {
    display: 'flex', alignItems: 'center', gap: '4px',
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
    padding: '6px 12px', borderRadius: '10px',
  },
  tooltip: {
    background: '#1e1e2e', border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', padding: '8px 12px',
    boxShadow: '0 8px 25px rgba(0,0,0,0.4)',
  },
};

export default ProgressChart;
