import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart2, PieChart as PieIcon, Circle, List,
  Users, Trophy, Clock, RefreshCw, CheckCircle, MessageSquare,
} from 'lucide-react';
import WordCloud from '../shared/WordCloud';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts';
import { useSocket } from '../../context/SocketContext';
import { formatTime } from '../../utils/helpers';
import api from '../../services/api';

const COLORS = ['#8b5cf6', '#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e'];
const CORRECT_COLOR = '#10b981';
const WRONG_COLOR = '#6366f1';

const CHART_TYPES = [
  { id: 'bar',    icon: BarChart2,  label: 'Bar'    },
  { id: 'pie',    icon: PieIcon,    label: 'Pie'    },
  { id: 'donut',  icon: Circle,     label: 'Donut'  },
  { id: 'list',   icon: List,       label: 'List'   },
];

const MEDALS = ['🥇', '🥈', '🥉'];

// ---------- custom bar label ----------
const BarTopLabel = ({ x, y, width, value, total }) => {
  if (!value) return null;
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <text x={x + width / 2} y={y - 6} textAnchor="middle" fill="#e5e7eb" fontSize={11} fontWeight={600}>
      {pct}%
    </text>
  );
};

// ---------- custom pie label ----------
const PieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  const x = cx + r * Math.cos(-midAngle * RADIAN);
  const y = cy + r * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={11} fontWeight={700}>
      {`${Math.round(percent * 100)}%`}
    </text>
  );
};

// ---------- custom tooltip ----------
const ChartTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-white font-semibold mb-0.5 max-w-[160px] truncate">{d.name}</p>
      <p className="text-gray-400">{d.count} response{d.count !== 1 ? 's' : ''} · {d.pct}%</p>
    </div>
  );
};

export default function LiveDashboard({ questionId, question }) {
  const socketRef = useSocket();
  const [chartType, setChartType] = useState('bar');
  const [totalResponses, setTotalResponses] = useState(0);
  const [optionDistribution, setOptionDistribution] = useState({});
  const [textAnswers, setTextAnswers] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [latestResponse, setLatestResponse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pulse, setPulse] = useState(false);

  const fetchCurrent = useCallback(async () => {
    if (!questionId) return;
    try {
      const { data } = await api.get(`/responses/${questionId}/leaderboard`);
      setTotalResponses(data.totalResponses);
      setOptionDistribution(data.optionDistribution || {});
      setTextAnswers(data.textAnswers || []);
      setLeaderboard(data.leaderboard || []);
    } finally {
      setLoading(false);
    }
  }, [questionId]);

  useEffect(() => { fetchCurrent(); }, [fetchCurrent]);

  useEffect(() => {
    const socket = socketRef?.current;
    if (!socket || !questionId) return;
    socket.emit('join:admin', questionId);

    const handleNew = ({ response, totalResponses: total, leaderboard: lb, optionDistribution: dist, textAnswers: ta }) => {
      setTotalResponses(total);
      setLeaderboard(lb || []);
      setOptionDistribution(dist || {});
      setTextAnswers(ta || []);
      setLatestResponse(response);
      setPulse(true);
      setTimeout(() => { setLatestResponse(null); setPulse(false); }, 3000);
    };

    socket.on('response:new', handleNew);
    return () => socket.off('response:new', handleNew);
  }, [questionId, socketRef]);

  // Build chart data from question options + distribution
  const chartData = question?.options?.map((opt, i) => ({
    name: opt.text,
    shortName: opt.text.length > 18 ? opt.text.slice(0, 16) + '…' : opt.text,
    count: optionDistribution[i] || 0,
    pct: totalResponses ? Math.round(((optionDistribution[i] || 0) / totalResponses) * 100) : 0,
    isCorrect: i === question?.correctOptionIndex,
    color: i === question?.correctOptionIndex ? CORRECT_COLOR : COLORS[i % COLORS.length],
  })) || [];

  const hasData = totalResponses > 0;

  return (
    <div className="space-y-4">

      {/* Header row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className={`w-2 h-2 rounded-full transition-colors ${pulse ? 'bg-emerald-400 animate-ping' : hasData ? 'bg-emerald-500' : 'bg-gray-600'}`} />
          <span className="text-xs text-gray-500 font-medium">
            {hasData ? 'Live' : 'Waiting for responses'}
          </span>
        </div>
        <button onClick={fetchCurrent} className="p-1 rounded-lg hover:bg-gray-800 text-gray-600 hover:text-gray-300 transition-colors">
          <RefreshCw size={12} />
        </button>
      </div>

      {/* Response count card */}
      <div className="bg-gradient-to-r from-brand-900/40 to-violet-900/30 border border-brand-800/50 rounded-xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-brand-600/30 flex items-center justify-center">
          <Users size={18} className="text-brand-400" />
        </div>
        <div>
          <p className="text-3xl font-bold text-white tabular-nums">
            {loading ? '—' : totalResponses}
          </p>
          <p className="text-xs text-gray-500">Total Responses</p>
        </div>
      </div>

      {/* Latest activity */}
      <AnimatePresence>
        {latestResponse && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className={`text-xs px-3 py-2.5 rounded-xl font-medium flex items-center gap-2
              ${question?.type === 'text'
                ? 'bg-brand-500/15 text-brand-300 border border-brand-800/50'
                : latestResponse.isCorrect
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-800/50'
                  : 'bg-red-500/15 text-red-300 border border-red-800/50'}`}
          >
            <span className="text-base">
              {question?.type === 'text' ? '💬' : latestResponse.isCorrect ? '✅' : '❌'}
            </span>
            <span>
              <span className="font-semibold">{latestResponse.studentName}</span>
              {question?.type === 'text'
                ? ' just answered'
                : latestResponse.isCorrect ? ' answered correctly' : ' answered wrong'}
              {' '}in <span className="font-semibold">{formatTime(latestResponse.timeTakenMs)}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Word cloud — text questions */}
      {question?.type === 'text' && (
        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-3 pt-3 pb-1">
            <MessageSquare size={13} className="text-brand-400" />
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Word Cloud</span>
          </div>
          <WordCloud
            words={textAnswers}
            emptyText="Word cloud will appear as students submit answers"
          />
        </div>
      )}

      {/* Chart section */}
      {question?.type === 'mcq' && (
        <div className="bg-gray-900/60 border border-gray-800 rounded-2xl overflow-hidden">

          {/* Chart type switcher — like Mentimeter */}
          <div className="flex items-center gap-1 px-3 pt-3 pb-0">
            {CHART_TYPES.map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                onClick={() => setChartType(id)}
                title={label}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all
                  ${chartType === id
                    ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/40'
                    : 'text-gray-500 hover:text-gray-300 hover:bg-gray-800'}`}
              >
                <Icon size={13} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>

          {/* Chart area */}
          <div className="p-3 pt-2">
            <AnimatePresence mode="wait">
              {!hasData ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-36 flex flex-col items-center justify-center text-gray-700 gap-2"
                >
                  <BarChart2 size={28} />
                  <p className="text-xs">Chart will appear here as students respond</p>
                </motion.div>
              ) : (
                <motion.div
                  key={chartType}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  {/* BAR CHART */}
                  {chartType === 'bar' && (
                    <ResponsiveContainer width="100%" height={180}>
                      <BarChart data={chartData} margin={{ top: 20, right: 4, left: -28, bottom: 0 }} barCategoryGap="30%">
                        <XAxis
                          dataKey="shortName"
                          tick={{ fill: '#9ca3af', fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                          interval={0}
                        />
                        <YAxis hide allowDecimals={false} />
                        <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
                        <Bar dataKey="count" radius={[6, 6, 2, 2]} label={<BarTopLabel total={totalResponses} />}>
                          {chartData.map((entry, i) => (
                            <Cell key={i} fill={entry.color} fillOpacity={0.9} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}

                  {/* PIE CHART */}
                  {chartType === 'pie' && (
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie
                          data={chartData}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={72}
                          labelLine={false}
                          label={PieLabel}
                        >
                          {chartData.map((entry, i) => (
                            <Cell key={i} fill={entry.color} stroke="transparent" />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}

                  {/* DONUT CHART */}
                  {chartType === 'donut' && (
                    <ResponsiveContainer width="100%" height={180}>
                      <PieChart>
                        <Pie
                          data={chartData}
                          dataKey="count"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={42}
                          outerRadius={72}
                          labelLine={false}
                          label={PieLabel}
                        >
                          {chartData.map((entry, i) => (
                            <Cell key={i} fill={entry.color} stroke="transparent" />
                          ))}
                        </Pie>
                        <Tooltip content={<ChartTooltip />} />
                        {/* Center label */}
                        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fill="#e5e7eb" fontSize={18} fontWeight={700}>
                          {totalResponses}
                        </text>
                        <text x="50%" y="50%" dy={16} textAnchor="middle" dominantBaseline="central" fill="#6b7280" fontSize={9}>
                          responses
                        </text>
                      </PieChart>
                    </ResponsiveContainer>
                  )}

                  {/* LIST VIEW */}
                  {chartType === 'list' && (
                    <div className="space-y-2 py-1">
                      {chartData.map((entry, i) => (
                        <div key={i} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-300 flex items-center gap-1.5 truncate max-w-[70%]">
                              {entry.isCorrect && <CheckCircle size={11} className="text-emerald-400 flex-shrink-0" />}
                              {entry.name}
                            </span>
                            <span className="text-gray-400 font-semibold tabular-nums">{entry.pct}% ({entry.count})</span>
                          </div>
                          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${entry.pct}%` }}
                              transition={{ duration: 0.5, ease: 'easeOut' }}
                              className="h-full rounded-full"
                              style={{ backgroundColor: entry.color }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Option legend */}
            {hasData && chartType !== 'list' && (
              <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1.5">
                {chartData.map((entry, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: entry.color }} />
                    <span className="text-[10px] text-gray-500 leading-none truncate max-w-[80px]">
                      {entry.shortName}
                      {entry.isCorrect && ' ✓'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Leaderboard */}
      {leaderboard.length > 0 && (
        <div>
          <p className="text-xs text-gray-600 font-semibold uppercase tracking-wider mb-2 flex items-center gap-1.5">
            {question?.type === 'text'
              ? <><MessageSquare size={11} className="text-brand-400" /> Participants</>
              : <><Trophy size={11} className="text-yellow-500" /> Leaderboard</>}
          </p>
          <div className="space-y-1.5">
            <AnimatePresence mode="popLayout">
              {leaderboard.slice(0, 5).map((entry, i) => (
                <motion.div
                  key={entry.studentName}
                  layout
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-2.5 bg-gray-800/50 rounded-xl px-3 py-2.5"
                >
                  <span className="text-base w-6 text-center flex-shrink-0">
                    {question?.type === 'text'
                      ? <span className="text-xs text-gray-600 font-bold">{i + 1}</span>
                      : i < 3 ? MEDALS[i] : <span className="text-xs text-gray-600 font-bold">#{entry.rank}</span>}
                  </span>
                  <span className="flex-1 text-sm text-white truncate">{entry.studentName}</span>
                  {question?.type !== 'text' && (
                    <span className={`flex-shrink-0 text-xs font-semibold px-1.5 py-0.5 rounded-full
                      ${entry.isCorrect ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                      {entry.isCorrect ? '✓' : '✗'}
                    </span>
                  )}
                  {question?.type === 'text'
                    ? <span className="text-[10px] text-emerald-500 font-semibold flex-shrink-0">Responded</span>
                    : <span className="text-xs text-gray-600 flex items-center gap-0.5 flex-shrink-0">
                        <Clock size={9} /> {entry.timeDisplay}
                      </span>
                  }
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Empty leaderboard */}
      {!loading && leaderboard.length === 0 && (
        <p className="text-xs text-gray-700 text-center py-2">
          No responses yet — waiting for students to scan the QR
        </p>
      )}
    </div>
  );
}
