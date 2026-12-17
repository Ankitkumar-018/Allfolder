import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Trash2, BarChart2, ChevronRight, Calendar, ToggleLeft, ToggleRight } from 'lucide-react';

export default function QuizCard({ quiz, onDelete, onToggle, index }) {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, type: 'spring', stiffness: 280, damping: 24 }}
      onClick={() => navigate(`/admin/quizzes/${quiz._id}`)}
      className="group relative flex items-center gap-4 bg-gray-900/60 hover:bg-gray-900
        border border-gray-800/60 hover:border-brand-700/50
        rounded-2xl px-5 py-4 cursor-pointer transition-all duration-200"
    >
      {/* status strip */}
      <div className={`w-1 h-12 rounded-full flex-shrink-0 transition-all duration-300
        ${quiz.isActive ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-gray-700'}`}
      />

      {/* icon */}
      <div className="w-11 h-11 bg-gray-800 group-hover:bg-brand-900/40 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors">
        <BookOpen size={17} className="text-gray-500 group-hover:text-brand-400 transition-colors" />
      </div>

      {/* info */}
      <div className="flex-1 min-w-0">
        <p className="text-white font-bold truncate group-hover:text-brand-200 transition-colors mb-0.5">
          {quiz.title}
        </p>
        {quiz.description && (
          <p className="text-gray-600 text-xs truncate mb-1">{quiz.description}</p>
        )}
        <div className="flex items-center gap-3 text-[11px] text-gray-600">
          <span className="flex items-center gap-1">
            <BookOpen size={10} /> {quiz.questions?.length || 0} questions
          </span>
          <span className="flex items-center gap-1">
            <Calendar size={10} /> {new Date(quiz.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* status badge */}
      <span className={`text-xs font-bold px-3 py-1 rounded-full flex-shrink-0
        ${quiz.isActive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-800 text-gray-600'}`}>
        {quiz.isActive ? 'Active' : 'Inactive'}
      </span>

      {/* actions */}
      <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
        <button
          onClick={() => onToggle(quiz._id, !quiz.isActive)}
          title={quiz.isActive ? 'Deactivate' : 'Activate'}
          className="w-8 h-8 rounded-lg hover:bg-gray-800 flex items-center justify-center transition-colors text-gray-500 hover:text-brand-400"
        >
          {quiz.isActive
            ? <ToggleRight size={18} className="text-brand-500" />
            : <ToggleLeft size={18} />}
        </button>
        <button
          onClick={() => navigate(`/admin/quizzes/${quiz._id}/analytics`)}
          title="Analytics"
          className="w-8 h-8 rounded-lg hover:bg-gray-800 flex items-center justify-center transition-colors text-gray-500 hover:text-brand-400"
        >
          <BarChart2 size={15} />
        </button>
        <button
          onClick={() => onDelete(quiz._id)}
          title="Delete"
          className="w-8 h-8 rounded-lg hover:bg-red-900/30 flex items-center justify-center transition-colors text-gray-500 hover:text-red-400"
        >
          <Trash2 size={15} />
        </button>
      </div>

      <ChevronRight size={15} className="text-gray-700 group-hover:text-brand-500 transition-colors flex-shrink-0" />
    </motion.div>
  );
}
