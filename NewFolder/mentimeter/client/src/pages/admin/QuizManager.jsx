import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, X, Timer, BookOpen, Zap, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import QuizCard from '../../components/admin/QuizCard';
import BulkUpload from '../../components/admin/BulkUpload';
import Loader from '../../components/shared/Loader';

const EMPTY_FORM = { title: '', description: '', showCorrectAnswer: false, timerEnabled: false, defaultTimerSeconds: 30 };

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none group">
      <div
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-5 rounded-full transition-colors duration-200
          ${checked ? 'bg-brand-600' : 'bg-gray-700'}`}
      >
        <motion.div
          animate={{ x: checked ? 22 : 2 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm"
        />
      </div>
      <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{label}</span>
    </label>
  );
}

export default function QuizManager() {
  const [quizzes,   setQuizzes]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState('');
  const [showForm,  setShowForm]  = useState(false);
  const [showBulk,  setShowBulk]  = useState(false);
  const [form,      setForm]      = useState(EMPTY_FORM);
  const [saving,    setSaving]    = useState(false);

  useEffect(() => {
    api.get('/quizzes').then(({ data }) => setQuizzes(data.quizzes)).finally(() => setLoading(false));
  }, []);

  const createQuiz = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Title is required');
    setSaving(true);
    try {
      const { data } = await api.post('/quizzes', form);
      setQuizzes([data.quiz, ...quizzes]);
      setForm(EMPTY_FORM);
      setShowForm(false);
      toast.success('Quiz created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create quiz');
    } finally {
      setSaving(false);
    }
  };

  const deleteQuiz = async (id) => {
    if (!window.confirm('Delete this quiz and all its questions?')) return;
    try {
      await api.delete(`/quizzes/${id}`);
      setQuizzes(quizzes.filter(q => q._id !== id));
      toast.success('Quiz deleted');
    } catch {
      toast.error('Failed to delete quiz');
    }
  };

  const toggleQuiz = async (id, isActive) => {
    try {
      await api.put(`/quizzes/${id}`, { isActive });
      setQuizzes(quizzes.map(q => q._id === id ? { ...q, isActive } : q));
    } catch {
      toast.error('Failed to update quiz');
    }
  };

  const filtered = quizzes.filter(q => q.title.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <Loader />;

  return (
    <div className="min-h-full bg-gray-950 p-8">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-black text-white">Lecture Quizzes</h1>
            <p className="text-gray-600 mt-1">
              {quizzes.length} {quizzes.length === 1 ? 'quiz' : 'quizzes'} total
            </p>
          </div>
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => { setShowBulk(b => !b); setShowForm(false); }}
              className={`flex items-center gap-2 font-semibold px-4 py-3 rounded-2xl text-sm transition-all duration-200
                ${showBulk
                  ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  : 'bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-700/60'}`}
            >
              {showBulk ? <X size={14} /> : <Upload size={14} />}
              {showBulk ? 'Cancel' : 'Bulk Upload'}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => { setShowForm(f => !f); setShowBulk(false); }}
              className={`flex items-center gap-2 font-bold px-5 py-3 rounded-2xl text-sm transition-all duration-200
                ${showForm
                  ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                  : 'bg-gradient-to-r from-brand-600 to-violet-600 text-white shadow-xl shadow-brand-900/40 hover:from-brand-500 hover:to-violet-500'}`}
            >
              {showForm ? <X size={15} /> : <Plus size={15} />}
              {showForm ? 'Cancel' : 'New Lecture Quiz'}
            </motion.button>
          </div>
        </motion.div>

        {/* Bulk upload panel */}
        <AnimatePresence>
          {showBulk && (
            <motion.div
              key="bulk"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="mb-7"
            >
              <BulkUpload
                onDone={(quiz) => {
                  setQuizzes(prev => [quiz, ...prev]);
                  setShowBulk(false);
                }}
                onCancel={() => setShowBulk(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Create form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              className="mb-7"
            >
              <form
                onSubmit={createQuiz}
                className="bg-gray-900/80 border border-gray-800/80 rounded-3xl p-6 space-y-5"
              >
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-8 h-8 bg-brand-600/20 rounded-xl flex items-center justify-center">
                    <Zap size={14} className="text-brand-400" />
                  </div>
                  <h3 className="text-white font-black text-lg">Create New Lecture Quiz</h3>
                </div>

                {/* Title */}
                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
                    Lecture Title *
                  </label>
                  <input
                    className="w-full bg-gray-800/60 border border-gray-700/60 text-white placeholder-gray-600
                      rounded-2xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500
                      focus:border-transparent transition-all duration-200 hover:border-gray-600"
                    placeholder="e.g. JavaScript Fundamentals — Week 3"
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">
                    Description <span className="text-gray-600 normal-case tracking-normal font-normal">(optional)</span>
                  </label>
                  <textarea
                    className="w-full bg-gray-800/60 border border-gray-700/60 text-white placeholder-gray-600
                      rounded-2xl px-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500
                      focus:border-transparent transition-all duration-200 hover:border-gray-600 resize-none"
                    rows={2}
                    placeholder="Brief description of this quiz..."
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                {/* Settings row */}
                <div className="bg-gray-800/40 rounded-2xl p-4 space-y-4">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Settings</p>
                  <div className="flex flex-wrap gap-5">
                    <Toggle
                      checked={form.showCorrectAnswer}
                      onChange={v => setForm({ ...form, showCorrectAnswer: v })}
                      label="Show correct answer after submission"
                    />
                    <Toggle
                      checked={form.timerEnabled}
                      onChange={v => setForm({ ...form, timerEnabled: v })}
                      label="Enable timer per question"
                    />
                  </div>

                  <AnimatePresence>
                    {form.timerEnabled && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex items-center gap-3 pt-1"
                      >
                        <Timer size={14} className="text-brand-400 flex-shrink-0" />
                        <span className="text-sm text-gray-400">Default timer:</span>
                        <input
                          type="number"
                          min={5}
                          max={300}
                          value={form.defaultTimerSeconds}
                          onChange={e => setForm({ ...form, defaultTimerSeconds: Number(e.target.value) })}
                          className="w-20 bg-gray-700 border border-gray-600 text-white text-sm text-center
                            rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
                        />
                        <span className="text-sm text-gray-600">seconds</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={saving}
                  className="w-full bg-gradient-to-r from-brand-600 to-violet-600 hover:from-brand-500 hover:to-violet-500
                    text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-brand-900/30
                    transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <span className="flex items-center justify-center gap-2">
                      <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="inline-block">⟳</motion.span>
                      Creating…
                    </span>
                  ) : 'Create Quiz →'}
                </motion.button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="relative mb-5"
        >
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" />
          <input
            className="w-full bg-gray-900/60 border border-gray-800/60 text-white placeholder-gray-600
              rounded-2xl pl-11 pr-4 py-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/50
              focus:border-brand-700/50 transition-all duration-200 hover:border-gray-700"
            placeholder="Search quizzes…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-300 transition-colors"
            >
              <X size={14} />
            </button>
          )}
        </motion.div>

        {/* Quiz list */}
        <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-gray-900/50 border border-dashed border-gray-800 rounded-3xl text-center py-16"
            >
              <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <BookOpen size={26} className="text-gray-600" />
              </div>
              <p className="text-white font-bold text-lg mb-1">
                {search ? 'No quizzes match your search' : 'No quizzes yet'}
              </p>
              <p className="text-gray-600 text-sm">
                {search ? 'Try a different keyword' : 'Create your first quiz to get started'}
              </p>
            </motion.div>
          ) : (
            <motion.div key="list" className="space-y-3">
              {filtered.map((quiz, i) => (
                <QuizCard key={quiz._id} quiz={quiz} index={i} onDelete={deleteQuiz} onToggle={toggleQuiz} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
