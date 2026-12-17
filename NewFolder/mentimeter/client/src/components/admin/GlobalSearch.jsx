import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Search, BookOpen, X } from 'lucide-react';
import api from '../../services/api';

export default function GlobalSearch({ open, onClose }) {
  const [query,   setQuery]   = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef  = useRef(null);
  const timerRef  = useRef(null);
  const navigate  = useNavigate();

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setQuery('');
      setResults([]);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  // Close on Escape
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Debounced search
  const doSearch = useCallback((q) => {
    if (!q.trim()) { setResults([]); setLoading(false); return; }
    setLoading(true);
    api.get(`/quizzes/search?q=${encodeURIComponent(q.trim())}`)
      .then(({ data }) => setResults(data.quizzes || []))
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    clearTimeout(timerRef.current);
    if (!val.trim()) { setResults([]); setLoading(false); return; }
    setLoading(true);
    timerRef.current = setTimeout(() => doSearch(val), 300);
  };

  const handleSelect = (quiz) => {
    onClose();
    navigate(`/admin/quizzes/${quiz._id}`);
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="search-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={handleBackdropClick}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-24 px-4"
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            className="w-full max-w-lg bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-800">
              <Search size={18} className="text-gray-500 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={handleChange}
                placeholder="Search quizzes…"
                className="flex-1 bg-transparent text-white placeholder-gray-600 text-sm outline-none"
              />
              {query && (
                <button
                  onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus(); }}
                  className="text-gray-600 hover:text-gray-400 transition-colors"
                >
                  <X size={15} />
                </button>
              )}
              <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-md bg-gray-800 border border-gray-700 text-gray-500 text-xs font-mono">
                Esc
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-80 overflow-y-auto">
              {loading && (
                <div className="flex items-center justify-center py-8">
                  <motion.div
                    className="flex gap-1.5"
                    initial="start"
                    animate="end"
                  >
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="w-2 h-2 rounded-full bg-brand-500"
                        animate={{ y: [0, -8, 0] }}
                        transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.12 }}
                      />
                    ))}
                  </motion.div>
                </div>
              )}

              {!loading && query && results.length === 0 && (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center mb-3">
                    <Search size={20} className="text-gray-600" />
                  </div>
                  <p className="text-gray-400 font-semibold text-sm">No results found</p>
                  <p className="text-gray-600 text-xs mt-1">Try a different search term</p>
                </div>
              )}

              {!loading && results.length > 0 && (
                <ul className="py-2">
                  {results.map((quiz, i) => (
                    <motion.li
                      key={quiz._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                    >
                      <button
                        onClick={() => handleSelect(quiz)}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-800/70 transition-colors text-left group"
                      >
                        <div className="w-9 h-9 bg-gray-800 group-hover:bg-brand-900/40 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors">
                          <BookOpen size={15} className="text-gray-500 group-hover:text-brand-400 transition-colors" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-semibold text-sm truncate group-hover:text-brand-200 transition-colors">
                            {quiz.title}
                          </p>
                          <p className="text-gray-600 text-xs mt-0.5">
                            {quiz.questionCount} question{quiz.questionCount !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0
                          ${quiz.isActive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-800 text-gray-600'}`}>
                          {quiz.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </button>
                    </motion.li>
                  ))}
                </ul>
              )}

              {!loading && !query && (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <p className="text-gray-600 text-sm">Start typing to search your quizzes</p>
                </div>
              )}
            </div>

            {/* Footer hint */}
            <div className="px-4 py-2.5 border-t border-gray-800 flex items-center gap-3 text-gray-700 text-xs">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-gray-600 font-mono text-xs">↑↓</kbd>
                navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-gray-600 font-mono text-xs">↵</kbd>
                open
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-gray-800 border border-gray-700 rounded text-gray-600 font-mono text-xs">Esc</kbd>
                close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
