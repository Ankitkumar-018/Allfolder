import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Zap, BarChart2, Users, QrCode } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

const FEATURES = [
  { icon: QrCode,    text: 'QR code per question' },
  { icon: Users,     text: 'Real-time responses'   },
  { icon: BarChart2, text: 'Live charts & leaderboard' },
];

export default function Login() {
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [showPw,  setShowPw]  = useState(false);
  const [loading, setLoading] = useState(false);
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex">

      {/* ── LEFT panel (hidden on mobile) ─────────────────────── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col items-center justify-center p-16">
        {/* gradient bg */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900 via-violet-950 to-gray-950" />

        {/* animated orbs */}
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand-600/30 rounded-full blur-3xl pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.35, 0.2] }}
          transition={{ duration: 11, repeat: Infinity, delay: 3 }}
          className="absolute bottom-1/4 right-1/4 w-56 h-56 bg-violet-600/25 rounded-full blur-3xl pointer-events-none"
        />

        {/* content */}
        <div className="relative z-10 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 18, delay: 0.2 }}
            className="w-20 h-20 bg-gradient-to-br from-brand-500 to-violet-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-brand-900/60"
          >
            <Zap size={36} className="text-white" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-4xl font-black text-white mb-3"
          >
            MasaiMeter
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-brand-300/70 text-lg mb-12"
          >
            Interactive quiz platform for<br />modern classrooms
          </motion.p>

          <div className="space-y-4">
            {FEATURES.map(({ icon: Icon, text }, i) => (
              <motion.div
                key={text}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="flex items-center gap-3 bg-white/5 backdrop-blur border border-white/10 rounded-2xl px-5 py-3.5"
              >
                <div className="w-9 h-9 bg-brand-600/40 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Icon size={16} className="text-brand-300" />
                </div>
                <span className="text-gray-200 font-medium">{text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT panel (form) ────────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          className="w-full max-w-sm"
        >
          {/* mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden justify-center">
            <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-900/50">
              <Zap size={20} className="text-white" />
            </div>
            <span className="text-2xl font-black text-white">MasaiMeter</span>
          </div>

          <h2 className="text-2xl font-black text-white mb-1">Welcome back</h2>
          <p className="text-gray-500 mb-8">Sign in to your admin panel</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
                Email Address
              </label>
              <input
                type="email"
                className="w-full bg-gray-900 border border-gray-800 text-white placeholder-gray-600
                  rounded-2xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500
                  focus:border-transparent transition-all duration-200 hover:border-gray-700"
                placeholder="admin@org.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="w-full bg-gray-900 border border-gray-800 text-white placeholder-gray-600
                    rounded-2xl px-4 py-3.5 pr-12 focus:outline-none focus:ring-2 focus:ring-brand-500
                    focus:border-transparent transition-all duration-200 hover:border-gray-700"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-brand-600 to-violet-600 hover:from-brand-500 hover:to-violet-500
                text-white font-bold py-4 rounded-2xl shadow-xl shadow-brand-900/40
                transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="inline-block">⟳</motion.span>
                  Signing in…
                </span>
              ) : 'Sign In →'}
            </motion.button>
          </form>
        </motion.div>
      </div>

    </div>
  );
}
