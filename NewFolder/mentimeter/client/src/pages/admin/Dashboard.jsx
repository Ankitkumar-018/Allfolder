import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, HelpCircle, TrendingUp, Plus, ChevronRight, Zap, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import Loader from '../../components/shared/Loader';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Good morning', emoji: '☀️' };
  if (h < 17) return { text: 'Good afternoon', emoji: '👋' };
  return { text: 'Good evening', emoji: '🌙' };
}

const STAT_CONFIGS = [
  {
    key: 'quizzes',
    label: 'Total Quizzes',
    icon: BookOpen,
    gradient: 'from-brand-600/20 to-violet-600/10',
    border: 'border-brand-800/50',
    iconBg: 'bg-brand-600/20',
    iconColor: 'text-brand-400',
    valueColor: 'text-brand-300',
  },
  {
    key: 'questions',
    label: 'Total Questions',
    icon: HelpCircle,
    gradient: 'from-emerald-600/20 to-teal-600/10',
    border: 'border-emerald-800/50',
    iconBg: 'bg-emerald-600/20',
    iconColor: 'text-emerald-400',
    valueColor: 'text-emerald-300',
  },
  {
    key: 'active',
    label: 'Active Quizzes',
    icon: TrendingUp,
    gradient: 'from-violet-600/20 to-purple-600/10',
    border: 'border-violet-800/50',
    iconBg: 'bg-violet-600/20',
    iconColor: 'text-violet-400',
    valueColor: 'text-violet-300',
  },
];

export default function Dashboard() {
  const { admin }    = useAuth();
  const navigate     = useNavigate();
  const [quizzes,  setQuizzes]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const greeting = getGreeting();

  useEffect(() => {
    api.get('/quizzes').then(({ data }) => setQuizzes(data.quizzes)).finally(() => setLoading(false));
  }, []);

  const stats = {
    quizzes:   quizzes.length,
    questions: quizzes.reduce((s, q) => s + (q.questions?.length || 0), 0),
    active:    quizzes.filter(q => q.isActive).length,
  };

  if (loading) return <Loader />;

  return (
    <div className="min-h-full bg-gray-950 p-8">
      <div className="max-w-5xl mx-auto">

        {/* ── Welcome header ────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-500 text-sm font-medium mb-1">
                {greeting.emoji} {greeting.text}
              </p>
              <h1 className="text-3xl font-black text-white">
                {admin?.name?.split(' ')[0]}
              </h1>
              <p className="text-gray-600 mt-1">
                Here's what's happening on your platform
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/admin/quizzes')}
              className="flex items-center gap-2 bg-gradient-to-r from-brand-600 to-violet-600
                text-white font-bold px-5 py-3 rounded-2xl shadow-xl shadow-brand-900/40
                hover:from-brand-500 hover:to-violet-500 transition-all duration-200 text-sm"
            >
              <Plus size={16} /> New Quiz
            </motion.button>
          </div>
        </motion.div>

        {/* ── Stat cards ────────────────────────────────────── */}
        <div className="grid grid-cols-3 gap-5 mb-10">
          {STAT_CONFIGS.map(({ key, label, icon: Icon, gradient, border, iconBg, iconColor, valueColor }, i) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 260, damping: 22 }}
              className={`relative overflow-hidden bg-gradient-to-br ${gradient} border ${border} rounded-3xl p-6`}
            >
              <div className={`w-11 h-11 ${iconBg} rounded-2xl flex items-center justify-center mb-5`}>
                <Icon size={20} className={iconColor} />
              </div>
              <p className={`text-4xl font-black ${valueColor} mb-1 tabular-nums`}>
                {stats[key]}
              </p>
              <p className="text-gray-500 text-sm font-medium">{label}</p>

              {/* subtle decoration */}
              <div className={`absolute -right-4 -bottom-4 w-20 h-20 ${iconBg} rounded-full blur-xl opacity-60`} />
            </motion.div>
          ))}
        </div>

        {/* ── Recent quizzes ────────────────────────────────── */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-black text-white">Recent Quizzes</h2>
          <button
            onClick={() => navigate('/admin/quizzes')}
            className="flex items-center gap-1 text-sm text-brand-400 hover:text-brand-300 font-medium transition-colors"
          >
            View all <ArrowRight size={14} />
          </button>
        </div>

        {quizzes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gray-900/50 border border-dashed border-gray-800 rounded-3xl text-center py-16"
          >
            <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Zap size={28} className="text-gray-600" />
            </div>
            <p className="text-white font-bold text-lg mb-1">No quizzes yet</p>
            <p className="text-gray-600 text-sm mb-6">Create your first quiz to get started</p>
            <button
              onClick={() => navigate('/admin/quizzes')}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-600 to-violet-600
                text-white font-bold px-6 py-3 rounded-2xl shadow-xl shadow-brand-900/40 text-sm"
            >
              <Plus size={15} /> Create Quiz
            </button>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {quizzes.slice(0, 6).map((q, i) => (
              <motion.div
                key={q._id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.06, type: 'spring', stiffness: 280, damping: 24 }}
                onClick={() => navigate(`/admin/quizzes/${q._id}`)}
                className="group flex items-center gap-4 bg-gray-900/60 hover:bg-gray-900
                  border border-gray-800/60 hover:border-brand-700/50
                  rounded-2xl px-5 py-4 cursor-pointer transition-all duration-200"
              >
                {/* status strip */}
                <div className={`w-1 h-10 rounded-full flex-shrink-0 transition-all
                  ${q.isActive ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-gray-700'}`}
                />

                {/* icon */}
                <div className="w-10 h-10 bg-gray-800 group-hover:bg-brand-900/40 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors">
                  <BookOpen size={16} className="text-gray-500 group-hover:text-brand-400 transition-colors" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold truncate group-hover:text-brand-200 transition-colors">
                    {q.title}
                  </p>
                  <p className="text-gray-600 text-xs mt-0.5">
                    {q.questions?.length || 0} questions · {new Date(q.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <span className={`text-xs font-bold px-3 py-1 rounded-full flex-shrink-0
                  ${q.isActive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-800 text-gray-600'}`}>
                  {q.isActive ? 'Active' : 'Inactive'}
                </span>

                <ChevronRight size={16} className="text-gray-700 group-hover:text-brand-500 transition-colors flex-shrink-0" />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
