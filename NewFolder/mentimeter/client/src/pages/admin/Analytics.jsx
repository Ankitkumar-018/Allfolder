import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, TrendingUp, Users, CheckCircle, Clock, BarChart2, ExternalLink } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import api from '../../services/api';
import Loader from '../../components/shared/Loader';

const OPTION_COLORS = ['#6366f1', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e'];

const STAT_CONFIGS = [
  {
    label: 'Total Responses',
    key: 'responses',
    icon: Users,
    gradient: 'from-brand-600/20 to-violet-600/10',
    border: 'border-brand-800/50',
    iconBg: 'bg-brand-600/20',
    iconColor: 'text-brand-400',
    valueColor: 'text-brand-300',
  },
  {
    label: 'Correct Answers',
    key: 'correct',
    icon: CheckCircle,
    gradient: 'from-emerald-600/20 to-teal-600/10',
    border: 'border-emerald-800/50',
    iconBg: 'bg-emerald-600/20',
    iconColor: 'text-emerald-400',
    valueColor: 'text-emerald-300',
  },
  {
    label: 'Overall Accuracy',
    key: 'accuracy',
    icon: TrendingUp,
    gradient: 'from-violet-600/20 to-purple-600/10',
    border: 'border-violet-800/50',
    iconBg: 'bg-violet-600/20',
    iconColor: 'text-violet-400',
    valueColor: 'text-violet-300',
  },
  {
    label: 'Avg Response Time',
    key: 'avgTime',
    icon: Clock,
    gradient: 'from-amber-600/20 to-orange-600/10',
    border: 'border-amber-800/50',
    iconBg: 'bg-amber-600/20',
    iconColor: 'text-amber-400',
    valueColor: 'text-amber-300',
  },
];

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-gray-400 mb-1">{label}</p>
      <p className="text-white font-bold">{payload[0].value} responses</p>
    </div>
  );
}

export default function Analytics() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/quizzes/${quizId}/analytics`).then(({ data }) => setData(data)).finally(() => setLoading(false));
  }, [quizId]);

  const exportCSV = () => window.open(`/api/quizzes/${quizId}/export`, '_blank');

  if (loading) return <Loader />;
  if (!data) return (
    <div className="min-h-full bg-gray-950 flex items-center justify-center">
      <p className="text-gray-500">Analytics not found</p>
    </div>
  );

  const totals = data.analytics.reduce(
    (acc, q) => ({
      responses: acc.responses + q.totalResponses,
      correct: acc.correct + q.correctResponses,
      avgTime: acc.avgTime + q.avgTimeTakenMs,
    }),
    { responses: 0, correct: 0, avgTime: 0 }
  );

  const overallAccuracy = totals.responses ? Math.round((totals.correct / totals.responses) * 100) : 0;
  const avgTimeMs = data.analytics.length ? Math.round(totals.avgTime / data.analytics.length) : 0;
  const avgTimeDisplay = avgTimeMs < 1000 ? `${avgTimeMs}ms` : `${(avgTimeMs / 1000).toFixed(1)}s`;

  const statValues = {
    responses: totals.responses,
    correct: totals.correct,
    accuracy: `${overallAccuracy}%`,
    avgTime: avgTimeDisplay,
  };

  return (
    <div className="min-h-full bg-gray-950 p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-10"
        >
          <button
            onClick={() => navigate(`/admin/quizzes/${quizId}`)}
            className="w-10 h-10 bg-gray-900 border border-gray-800 rounded-xl flex items-center justify-center
              text-gray-400 hover:text-white hover:border-gray-700 transition-all"
          >
            <ArrowLeft size={17} />
          </button>
          <div className="flex-1 min-w-0">
            <p className="text-gray-600 text-xs font-medium uppercase tracking-wider mb-0.5">Analytics</p>
            <h1 className="text-2xl font-black text-white truncate">{data.quiz?.title}</h1>
          </div>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={exportCSV}
            className="flex items-center gap-2 bg-gray-900 border border-gray-800 hover:border-gray-700
              text-gray-300 hover:text-white font-semibold px-4 py-2.5 rounded-2xl text-sm transition-all"
          >
            <Download size={14} /> Export CSV
          </motion.button>
        </motion.div>

        {/* Summary stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {STAT_CONFIGS.map(({ label, key, icon: Icon, gradient, border, iconBg, iconColor, valueColor }, i) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 260, damping: 22 }}
              className={`relative overflow-hidden bg-gradient-to-br ${gradient} border ${border} rounded-3xl p-5`}
            >
              <div className={`w-10 h-10 ${iconBg} rounded-2xl flex items-center justify-center mb-4`}>
                <Icon size={18} className={iconColor} />
              </div>
              <p className={`text-3xl font-black ${valueColor} mb-1 tabular-nums`}>{statValues[key]}</p>
              <p className="text-gray-500 text-xs font-medium leading-tight">{label}</p>
              <div className={`absolute -right-4 -bottom-4 w-16 h-16 ${iconBg} rounded-full blur-xl opacity-60`} />
            </motion.div>
          ))}
        </div>

        {/* Per-question breakdown */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-black text-white">Question Breakdown</h2>
          <p className="text-sm text-gray-600">{data.analytics.length} questions</p>
        </div>

        <div className="space-y-4">
          {data.analytics.map((q, i) => {
            const chartData = Object.entries(q.optionDistribution).map(([k, v]) => ({
              name: `Opt ${Number(k) + 1}`,
              count: v,
              index: Number(k),
            }));
            const hasData = chartData.length > 0;

            return (
              <motion.div
                key={q.questionId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.07, type: 'spring', stiffness: 260, damping: 22 }}
                className="bg-gray-900/60 border border-gray-800/60 rounded-3xl p-6 hover:border-gray-700/60 transition-colors"
              >
                {/* Question header */}
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="flex-shrink-0 w-7 h-7 bg-gray-800 rounded-lg flex items-center justify-center text-xs font-black text-gray-500">
                      {i + 1}
                    </span>
                    <p className="text-white font-semibold leading-snug">{q.questionText}</p>
                  </div>

                  <div className="flex items-center gap-4 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-xl font-black text-white tabular-nums">{q.totalResponses}</p>
                      <p className="text-[11px] text-gray-600">responses</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xl font-black tabular-nums ${q.accuracyRate >= 70 ? 'text-emerald-400' : q.accuracyRate >= 40 ? 'text-amber-400' : 'text-red-400'}`}>
                        {q.accuracyRate}%
                      </p>
                      <p className="text-[11px] text-gray-600">accuracy</p>
                    </div>
                    <button
                      onClick={() => navigate(`/admin/quizzes/${quizId}/questions/${q.questionId}/analytics`)}
                      className="w-8 h-8 rounded-xl bg-gray-800 hover:bg-brand-900/40 flex items-center justify-center
                        text-gray-500 hover:text-brand-400 transition-colors"
                      title="Full analytics"
                    >
                      <ExternalLink size={13} />
                    </button>
                  </div>
                </div>

                {/* Accuracy bar */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-[11px] text-gray-600 mb-1.5">
                    <span>Accuracy</span>
                    <span>{q.accuracyRate}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${q.accuracyRate}%` }}
                      transition={{ delay: 0.3 + i * 0.07, duration: 0.6, ease: 'easeOut' }}
                      className={`h-full rounded-full ${q.accuracyRate >= 70 ? 'bg-emerald-500' : q.accuracyRate >= 40 ? 'bg-amber-500' : 'bg-red-500'}`}
                    />
                  </div>
                </div>

                {/* Bar chart */}
                {hasData && (
                  <ResponsiveContainer width="100%" height={100}>
                    <BarChart data={chartData} barCategoryGap="30%">
                      <XAxis
                        dataKey="name"
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis hide />
                      <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                      <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                        {chartData.map(({ index }) => (
                          <Cell key={index} fill={OPTION_COLORS[index % OPTION_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}

                {!hasData && (
                  <div className="flex items-center gap-2 text-gray-700 text-sm py-2">
                    <BarChart2 size={14} /> No responses yet
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {data.analytics.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gray-900/50 border border-dashed border-gray-800 rounded-3xl text-center py-16"
          >
            <div className="text-4xl mb-4">📊</div>
            <p className="text-white font-bold text-lg mb-1">No data yet</p>
            <p className="text-gray-600 text-sm">Students haven't answered any questions in this quiz</p>
          </motion.div>
        )}

      </div>
    </div>
  );
}
