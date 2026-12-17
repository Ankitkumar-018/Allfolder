import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import { BookOpen, HelpCircle, MessageSquare, Calendar, ArrowLeft, ChevronRight } from 'lucide-react';
import superApi from '../../services/superApi';
import Loader from '../../components/shared/Loader';

export default function AdminDetail() {
  const { adminId } = useParams();
  const navigate = useNavigate();
  const [admin,   setAdmin]   = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    superApi.get(`/super/admins/${adminId}`)
      .then(({ data }) => {
        setAdmin(data.admin);
        setQuizzes(data.quizzes);
      })
      .finally(() => setLoading(false));
  }, [adminId]);

  if (loading) return <Loader />;
  if (!admin) return (
    <div className="min-h-full bg-gray-950 p-8 flex items-center justify-center">
      <p className="text-gray-500">Admin not found.</p>
    </div>
  );

  return (
    <div className="min-h-full bg-gray-950 p-8">
      <div className="max-w-5xl mx-auto">

        {/* Back button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => navigate('/super/admins')}
          className="flex items-center gap-2 text-gray-500 hover:text-emerald-400 text-sm font-medium mb-6 transition-colors"
        >
          <ArrowLeft size={14} /> Back to Admins
        </motion.button>

        {/* Admin info card */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-900/60 border border-gray-800 rounded-3xl p-6 mb-8"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center text-2xl font-black text-white shadow-lg shadow-emerald-900/50">
              {admin.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-black text-white">{admin.name}</h1>
              <p className="text-gray-500">{admin.email}</p>
              <div className="flex items-center gap-1.5 mt-1 text-gray-600">
                <Calendar size={12} />
                <span className="text-xs">Joined {new Date(admin.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
              </div>
            </div>
            <div className="hidden sm:grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-black text-emerald-400">{quizzes.length}</p>
                <p className="text-xs text-gray-600">Quizzes</p>
              </div>
              <div>
                <p className="text-2xl font-black text-teal-400">
                  {quizzes.reduce((s, q) => s + (q.questionCount || 0), 0)}
                </p>
                <p className="text-xs text-gray-600">Questions</p>
              </div>
              <div>
                <p className="text-2xl font-black text-cyan-400">
                  {quizzes.reduce((s, q) => s + (q.responseCount || 0), 0)}
                </p>
                <p className="text-xs text-gray-600">Responses</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quiz list */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-black text-white">
            Quizzes <span className="text-gray-600 font-normal text-base">({quizzes.length})</span>
          </h2>
        </div>

        {quizzes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-gray-900/50 border border-dashed border-gray-800 rounded-3xl text-center py-12"
          >
            <div className="w-14 h-14 bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <BookOpen size={24} className="text-gray-600" />
            </div>
            <p className="text-white font-bold mb-1">No quizzes</p>
            <p className="text-gray-600 text-sm">This admin hasn't created any quizzes yet</p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {quizzes.map((quiz, i) => (
              <motion.div
                key={quiz._id}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, type: 'spring', stiffness: 280, damping: 24 }}
                className="flex items-center gap-4 bg-gray-900/60 border border-gray-800/60 rounded-2xl px-5 py-4"
              >
                {/* Status strip */}
                <div className={`w-1 h-10 rounded-full flex-shrink-0
                  ${quiz.isActive ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-gray-700'}`}
                />

                {/* Icon */}
                <div className="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center flex-shrink-0">
                  <BookOpen size={16} className="text-gray-500" />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-white font-bold truncate">{quiz.title}</p>
                  <div className="flex items-center gap-4 mt-0.5">
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <HelpCircle size={11} className="text-teal-500" />
                      {quiz.questionCount} questions
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <MessageSquare size={11} className="text-sky-500" />
                      {quiz.responseCount} responses
                    </span>
                    <span className="flex items-center gap-1 text-xs text-gray-600">
                      <Calendar size={11} />
                      {new Date(quiz.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <span className={`text-xs font-bold px-3 py-1 rounded-full flex-shrink-0
                  ${quiz.isActive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-gray-800 text-gray-600'}`}>
                  {quiz.isActive ? 'Active' : 'Inactive'}
                </span>

                <ChevronRight size={16} className="text-gray-700 flex-shrink-0" />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
