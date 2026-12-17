import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, BookOpen, HelpCircle, MessageSquare, Shield } from 'lucide-react';
import superApi from '../../services/superApi';
import Loader from '../../components/shared/Loader';

const STAT_CONFIGS = [
  {
    key: 'totalAdmins',
    label: 'Total Admins',
    icon: Users,
    gradient: 'from-emerald-600/20 to-teal-600/10',
    border: 'border-emerald-800/50',
    iconBg: 'bg-emerald-600/20',
    iconColor: 'text-emerald-400',
    valueColor: 'text-emerald-300',
  },
  {
    key: 'totalQuizzes',
    label: 'Total Quizzes',
    icon: BookOpen,
    gradient: 'from-teal-600/20 to-cyan-600/10',
    border: 'border-teal-800/50',
    iconBg: 'bg-teal-600/20',
    iconColor: 'text-teal-400',
    valueColor: 'text-teal-300',
  },
  {
    key: 'totalQuestions',
    label: 'Total Questions',
    icon: HelpCircle,
    gradient: 'from-cyan-600/20 to-sky-600/10',
    border: 'border-cyan-800/50',
    iconBg: 'bg-cyan-600/20',
    iconColor: 'text-cyan-400',
    valueColor: 'text-cyan-300',
  },
  {
    key: 'totalResponses',
    label: 'Total Responses',
    icon: MessageSquare,
    gradient: 'from-sky-600/20 to-blue-600/10',
    border: 'border-sky-800/50',
    iconBg: 'bg-sky-600/20',
    iconColor: 'text-sky-400',
    valueColor: 'text-sky-300',
  },
];

export default function SuperDashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    superApi.get('/super/dashboard')
      .then(({ data }) => setStats(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="min-h-full bg-gray-950 p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-900/50">
              <Shield size={18} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">Platform Dashboard</h1>
              <p className="text-gray-500 text-sm">Global overview of the MasaiMeter platform</p>
            </div>
          </div>
        </motion.div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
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
                {stats?.[key] ?? 0}
              </p>
              <p className="text-gray-500 text-sm font-medium">{label}</p>
              <div className={`absolute -right-4 -bottom-4 w-20 h-20 ${iconBg} rounded-full blur-xl opacity-60`} />
            </motion.div>
          ))}
        </div>

        {/* Info card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gray-900/60 border border-gray-800 rounded-3xl p-6"
        >
          <h2 className="text-lg font-black text-white mb-3">Quick Actions</h2>
          <p className="text-gray-500 text-sm">
            Use the sidebar to navigate to <span className="text-emerald-400 font-semibold">Admins</span> to view and manage all admin accounts and their associated quizzes.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
