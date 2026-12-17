import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, ArrowRight, ArrowLeftCircle, BarChart2,
  PieChart as PieIcon, Circle, List, Users, CheckCircle,
  Clock, Target, Download, Wifi, WifiOff, MessageSquare,
} from 'lucide-react';
import WordCloud from '../../components/shared/WordCloud';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Cell, PieChart, Pie, CartesianGrid,
} from 'recharts';
import { motion as m } from 'framer-motion';
import { useSocket } from '../../context/SocketContext';
import api from '../../services/api';
import Loader from '../../components/shared/Loader';

/* ─── palette ────────────────────────────────────────────────── */
const PALETTE = ['#8b5cf6', '#6366f1', '#06b6d4', '#f59e0b', '#f43f5e', '#10b981'];
const CORRECT  = '#10b981';
const MEDALS   = ['🥇', '🥈', '🥉'];

/* ─── chart type config ──────────────────────────────────────── */
const CHART_TYPES = [
  { id: 'bar',   icon: BarChart2, label: 'Bar'   },
  { id: 'pie',   icon: PieIcon,   label: 'Pie'   },
  { id: 'donut', icon: Circle,    label: 'Donut' },
  { id: 'list',  icon: List,      label: 'List'  },
];

/* ─── recharts custom pieces ─────────────────────────────────── */
const BarLabel = ({ x, y, width, value, total }) => {
  if (!value || !total) return null;
  const pct = Math.round((value / total) * 100);
  return (
    <text x={x + width / 2} y={y - 10} textAnchor="middle"
      fill="#e5e7eb" fontSize={13} fontWeight={700}>
      {pct}%
    </text>
  );
};

const SliceLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
  if (percent < 0.05) return null;
  const R = Math.PI / 180;
  const r = innerRadius + (outerRadius - innerRadius) * 0.55;
  return (
    <text
      x={cx + r * Math.cos(-midAngle * R)}
      y={cy + r * Math.sin(-midAngle * R)}
      fill="#fff" textAnchor="middle" dominantBaseline="central"
      fontSize={13} fontWeight={700}
    >
      {`${Math.round(percent * 100)}%`}
    </text>
  );
};

const ChartTip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 shadow-2xl text-sm">
      <p className="text-white font-semibold mb-1">{d.name}</p>
      <p className="text-gray-400">{d.count} votes · <span className="text-brand-400 font-bold">{d.pct}%</span></p>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════ */
export default function QuestionAnalytics() {
  const { quizId, questionId: paramQId } = useParams();
  const navigate = useNavigate();
  const socketRef = useSocket();

  const [quiz, setQuiz]               = useState(null);
  const [currentQ, setCurrentQ]       = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [optionDist, setOptionDist]   = useState({});
  const [textAnswers, setTextAnswers] = useState([]);
  const [totalResp, setTotalResp]     = useState(0);
  const [chartType, setChartType]     = useState('bar');
  const [loading, setLoading]         = useState(true);
  const [live, setLive]               = useState(false);

  /* ── fetch quiz & initial question ── */
  useEffect(() => {
    api.get(`/quizzes/${quizId}`).then(({ data }) => {
      const q = data.quiz;
      setQuiz(q);
      const found = q.questions.find(x => x._id === paramQId) || q.questions[0];
      setCurrentQ(found);
    });
  }, [quizId, paramQId]);

  /* ── fetch response data for currentQ ── */
  const fetchResponses = useCallback(async (qId) => {
    if (!qId) return;
    setLoading(true);
    try {
      const { data } = await api.get(`/responses/${qId}/leaderboard`);
      setTotalResp(data.totalResponses);
      setOptionDist(data.optionDistribution || {});
      setTextAnswers(data.textAnswers || []);
      setLeaderboard(data.leaderboard || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentQ) fetchResponses(currentQ._id);
  }, [currentQ, fetchResponses]);

  /* ── socket real-time ── */
  useEffect(() => {
    const socket = socketRef?.current;
    if (!socket || !currentQ) return;

    socket.emit('join:admin', currentQ._id);
    setLive(socket.connected);

    const onNew = ({ totalResponses, leaderboard: lb, optionDistribution: dist, textAnswers: ta }) => {
      setTotalResp(totalResponses);
      setLeaderboard(lb || []);
      setOptionDist(dist || {});
      setTextAnswers(ta || []);
      setLive(true);
    };

    socket.on('response:new', onNew);
    socket.on('connect',    () => setLive(true));
    socket.on('disconnect', () => setLive(false));
    return () => {
      socket.off('response:new', onNew);
      socket.off('connect');
      socket.off('disconnect');
    };
  }, [currentQ, socketRef]);

  /* ── navigation helpers ── */
  const questions  = quiz?.questions || [];
  const qIndex     = questions.findIndex(q => q._id === currentQ?._id);
  const hasPrev    = qIndex > 0;
  const hasNext    = qIndex < questions.length - 1;
  const goTo       = (q) => { setCurrentQ(q); navigate(`/admin/quizzes/${quizId}/questions/${q._id}/analytics`, { replace: true }); };

  /* ── derived chart data ── */
  const chartData = currentQ?.options?.map((opt, i) => ({
    name:      opt.text,
    shortName: opt.text.length > 22 ? opt.text.slice(0, 20) + '…' : opt.text,
    count:     optionDist[i] || 0,
    pct:       totalResp ? Math.round(((optionDist[i] || 0) / totalResp) * 100) : 0,
    isCorrect: i === currentQ?.correctOptionIndex,
    color:     i === currentQ?.correctOptionIndex ? CORRECT : PALETTE[i % PALETTE.length],
  })) || [];

  const correctCount  = leaderboard.filter(r => r.isCorrect).length;
  const accuracy      = totalResp ? Math.round((correctCount / totalResp) * 100) : 0;
  const avgMs         = leaderboard.length
    ? Math.round(leaderboard.reduce((s, r) => s + r.timeTakenMs, 0) / leaderboard.length)
    : 0;
  const fmtTime = (ms) => ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(1)}s`;

  if (!quiz && loading) return <Loader fullscreen />;

  /* ══════════════════════ render ══════════════════════════════ */
  return (
    <div className="flex h-screen bg-gray-950 overflow-hidden">

      {/* ── LEFT: question navigation sidebar ─────────────────── */}
      <aside className="w-52 flex-shrink-0 bg-gray-900 border-r border-gray-800 flex flex-col">
        {/* back button */}
        <div className="p-4 border-b border-gray-800">
          <button
            onClick={() => navigate(`/admin/quizzes/${quizId}`)}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeftCircle size={16} /> Back to quiz
          </button>
          <p className="text-xs text-gray-600 mt-2 truncate font-medium">{quiz?.title}</p>
        </div>

        {/* question list */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {questions.map((q, i) => {
            const isActive = q._id === currentQ?._id;
            return (
              <button
                key={q._id}
                onClick={() => goTo(q)}
                className={`w-full text-left px-3 py-3 rounded-xl transition-all group
                  ${isActive
                    ? 'bg-brand-600 shadow-lg shadow-brand-900/40'
                    : 'hover:bg-gray-800'}`}
              >
                <p className={`text-xs font-semibold mb-1 ${isActive ? 'text-brand-200' : 'text-gray-600'}`}>
                  Q{i + 1}
                </p>
                <p className={`text-xs leading-snug line-clamp-2 ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-200'}`}>
                  {q.text}
                </p>
                {isActive && (
                  <div className="mt-2 flex items-center gap-1">
                    <div className={`w-1.5 h-1.5 rounded-full ${live ? 'bg-emerald-400 animate-pulse' : 'bg-gray-600'}`} />
                    <span className="text-[10px] text-brand-300">{live ? 'Live' : 'Offline'}</span>
                  </div>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* ── CENTER: large chart area ───────────────────────────── */}
      <main className="flex-1 flex flex-col overflow-hidden">

        {/* top bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-600 font-medium">
              Question {qIndex + 1} of {questions.length}
            </span>
            <span className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full
              ${live ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-800 text-gray-600'}`}>
              {live ? <Wifi size={11} /> : <WifiOff size={11} />}
              {live ? 'Live' : 'Offline'}
            </span>
          </div>

          {/* chart type switcher — hidden for text questions */}
          {currentQ?.type !== 'text' && (
            <div className="flex items-center gap-1 bg-gray-800/70 p-1 rounded-xl">
              {CHART_TYPES.map(({ id, icon: Icon, label }) => (
                <button
                  key={id}
                  onClick={() => setChartType(id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                    ${chartType === id
                      ? 'bg-brand-600 text-white shadow-md shadow-brand-900/50'
                      : 'text-gray-500 hover:text-gray-200 hover:bg-gray-700'}`}
                >
                  <Icon size={13} /> {label}
                </button>
              ))}
            </div>
          )}
          {currentQ?.type === 'text' && (
            <div className="flex items-center gap-2 bg-gray-800/70 px-3 py-2 rounded-xl">
              <MessageSquare size={13} className="text-brand-400" />
              <span className="text-xs font-semibold text-gray-400">Word Cloud</span>
            </div>
          )}

          <button
            onClick={() => window.open(`/api/quizzes/${quizId}/export`, '_blank')}
            className="flex items-center gap-2 text-xs text-gray-500 hover:text-white bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg transition-all"
          >
            <Download size={13} /> Export CSV
          </button>
        </div>

        {/* question text */}
        <div className="px-8 pt-6 pb-2">
          <AnimatePresence mode="wait">
            <motion.h1
              key={currentQ?._id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="text-2xl font-bold text-white leading-snug max-w-3xl"
            >
              {currentQ?.text}
            </motion.h1>
          </AnimatePresence>
        </div>

        {/* chart / word cloud */}
        <div className="flex-1 px-8 pb-4 overflow-hidden">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div key="loading" className="h-full flex items-center justify-center">
                <Loader />
              </motion.div>
            ) : totalResp === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full flex flex-col items-center justify-center gap-3 text-gray-700"
              >
                {currentQ?.type === 'text' ? <MessageSquare size={52} /> : <BarChart2 size={52} />}
                <p className="text-lg font-semibold">No responses yet</p>
                <p className="text-sm">
                  {currentQ?.type === 'text'
                    ? 'Word cloud will appear as students submit answers'
                    : 'Chart will appear here as students scan and answer'}
                </p>
              </motion.div>
            ) : currentQ?.type === 'text' ? (
              <motion.div
                key={`wordcloud-${currentQ?._id}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="h-full flex items-center justify-center overflow-auto py-4"
              >
                <WordCloud words={textAnswers} />
              </motion.div>
            ) : (
              <motion.div
                key={`${chartType}-${currentQ?._id}`}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="h-full flex flex-col"
              >
                {/* BAR */}
                {chartType === 'bar' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 36, right: 24, left: 0, bottom: 60 }} barCategoryGap="35%">
                      <CartesianGrid vertical={false} stroke="#1f2937" />
                      <XAxis
                        dataKey="shortName"
                        tick={{ fill: '#9ca3af', fontSize: 13 }}
                        axisLine={false}
                        tickLine={false}
                        interval={0}
                        angle={chartData.length > 3 ? -20 : 0}
                        textAnchor={chartData.length > 3 ? 'end' : 'middle'}
                        height={60}
                      />
                      <YAxis
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        allowDecimals={false}
                        width={28}
                      />
                      <Tooltip content={<ChartTip />} cursor={{ fill: 'rgba(255,255,255,0.04)', radius: 8 }} />
                      <Bar dataKey="count" radius={[8, 8, 3, 3]} label={<BarLabel total={totalResp} />} maxBarSize={100}>
                        {chartData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} fillOpacity={0.92} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}

                {/* PIE */}
                {chartType === 'pie' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        outerRadius="60%"
                        labelLine={false}
                        label={SliceLabel}
                        animationBegin={0}
                        animationDuration={600}
                      >
                        {chartData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTip />} />
                    </PieChart>
                  </ResponsiveContainer>
                )}

                {/* DONUT */}
                {chartType === 'donut' && (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="count"
                        nameKey="name"
                        cx="50%"
                        cy="48%"
                        innerRadius="30%"
                        outerRadius="58%"
                        labelLine={false}
                        label={SliceLabel}
                        animationBegin={0}
                        animationDuration={600}
                      >
                        {chartData.map((entry, i) => (
                          <Cell key={i} fill={entry.color} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip content={<ChartTip />} />
                      {/* center text */}
                      <text x="50%" y="46%" textAnchor="middle" dominantBaseline="central"
                        fill="#fff" fontSize={32} fontWeight={800}>{totalResp}</text>
                      <text x="50%" y="54%" textAnchor="middle" dominantBaseline="central"
                        fill="#6b7280" fontSize={12}>responses</text>
                    </PieChart>
                  </ResponsiveContainer>
                )}

                {/* LIST */}
                {chartType === 'list' && (
                  <div className="flex-1 overflow-y-auto space-y-4 py-2 pr-2">
                    {chartData.map((entry, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.06 }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {entry.isCorrect && <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />}
                            <span className="text-sm text-gray-200 font-medium">{entry.name}</span>
                          </div>
                          <span className="text-sm font-bold tabular-nums" style={{ color: entry.color }}>
                            {entry.pct}% <span className="text-gray-600 font-normal text-xs">({entry.count})</span>
                          </span>
                        </div>
                        <div className="h-3 bg-gray-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${entry.pct}%` }}
                            transition={{ duration: 0.6, ease: 'easeOut', delay: i * 0.06 }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: entry.color }}
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* colour legend — MCQ only */}
        {totalResp > 0 && chartType !== 'list' && currentQ?.type !== 'text' && (
          <div className="px-8 pb-4 flex flex-wrap gap-x-5 gap-y-2">
            {chartData.map((entry, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm flex-shrink-0" style={{ backgroundColor: entry.color }} />
                <span className="text-xs text-gray-400">
                  {entry.name}
                  {entry.isCorrect && <span className="ml-1 text-emerald-500 font-bold">✓ correct</span>}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* prev / next nav */}
        <div className="flex items-center justify-between px-8 py-3 border-t border-gray-800">
          <button
            onClick={() => hasPrev && goTo(questions[qIndex - 1])}
            disabled={!hasPrev}
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl transition-all
              disabled:opacity-30 disabled:cursor-not-allowed
              text-gray-400 hover:text-white hover:bg-gray-800 enabled:hover:bg-gray-800"
          >
            <ArrowLeft size={15} /> Previous
          </button>
          <span className="text-xs text-gray-700">{qIndex + 1} / {questions.length}</span>
          <button
            onClick={() => hasNext && goTo(questions[qIndex + 1])}
            disabled={!hasNext}
            className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-xl transition-all
              disabled:opacity-30 disabled:cursor-not-allowed
              text-gray-400 hover:text-white enabled:hover:bg-gray-800"
          >
            Next <ArrowRight size={15} />
          </button>
        </div>
      </main>

      {/* ── RIGHT: stats + leaderboard ────────────────────────── */}
      <aside className="w-64 flex-shrink-0 bg-gray-900 border-l border-gray-800 overflow-y-auto">

        {/* stats cards */}
        <div className="p-4 space-y-3 border-b border-gray-800">
          <p className="text-xs text-gray-600 font-semibold uppercase tracking-wider">Stats</p>

          {(currentQ?.type === 'text'
            ? [
                { icon: Users,  color: 'text-brand-400', bg: 'bg-brand-900/40', label: 'Responses', value: loading ? '—' : totalResp },
                { icon: Clock,  color: 'text-amber-400', bg: 'bg-amber-900/40', label: 'Avg Time',  value: loading || !avgMs ? '—' : fmtTime(avgMs) },
              ]
            : [
                { icon: Users,       color: 'text-brand-400',   bg: 'bg-brand-900/40',   label: 'Responses', value: loading ? '—' : totalResp },
                { icon: Target,      color: 'text-emerald-400', bg: 'bg-emerald-900/40', label: 'Accuracy',  value: loading ? '—' : `${accuracy}%` },
                { icon: Clock,       color: 'text-amber-400',   bg: 'bg-amber-900/40',   label: 'Avg Time',  value: loading || !avgMs ? '—' : fmtTime(avgMs) },
                { icon: CheckCircle, color: 'text-violet-400',  bg: 'bg-violet-900/40',  label: 'Correct',   value: loading ? '—' : correctCount },
              ]
          ).map(({ icon: Icon, color, bg, label, value }) => (
            <div key={label} className="flex items-center gap-3 bg-gray-800/50 rounded-xl p-3">
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
                <Icon size={15} className={color} />
              </div>
              <div>
                <p className="text-lg font-bold text-white leading-none">{value}</p>
                <p className="text-xs text-gray-600 mt-0.5">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* leaderboard / participants */}
        <div className="p-4">
          <p className="text-xs text-gray-600 font-semibold uppercase tracking-wider mb-3 flex items-center gap-1.5">
            {currentQ?.type === 'text'
              ? <><MessageSquare size={10} /> Participants</>
              : 'Leaderboard'}
          </p>

          {leaderboard.length === 0 ? (
            <p className="text-xs text-gray-700 text-center py-6">No responses yet</p>
          ) : (
            <AnimatePresence mode="popLayout">
              {leaderboard.map((entry, i) => (
                <motion.div
                  key={`${entry.studentName}-${entry.rank}`}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-2.5 py-2.5 border-b border-gray-800/60 last:border-0"
                >
                  <span className="w-6 text-center text-sm flex-shrink-0">
                    {currentQ?.type === 'text'
                      ? <span className="text-xs text-gray-600 font-bold">{i + 1}</span>
                      : i < 3 ? MEDALS[i] : <span className="text-xs text-gray-600 font-bold">#{i + 1}</span>}
                  </span>
                  <span className="flex-1 text-sm text-white truncate">{entry.studentName}</span>
                  {currentQ?.type === 'text' ? (
                    <span className="text-[10px] text-emerald-500 font-semibold flex-shrink-0">✓</span>
                  ) : (
                    <>
                      <span className={`text-xs font-bold flex-shrink-0 ${entry.isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                        {entry.isCorrect ? '✓' : '✗'}
                      </span>
                      <span className="text-xs text-gray-600 flex-shrink-0 tabular-nums">{entry.timeDisplay}</span>
                    </>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </aside>

    </div>
  );
}
