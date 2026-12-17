import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Plus, Trash2, Edit2, ToggleLeft, ToggleRight,
  QrCode, BarChart2, TrendingUp, Clock, Check, Upload,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Loader from '../../components/shared/Loader';
import QuestionForm from '../../components/admin/QuestionForm';
import BulkUpload from '../../components/admin/BulkUpload';
import QRDisplay from '../../components/shared/QRDisplay';
import LiveDashboard from '../../components/admin/LiveDashboard';

// colour strips for each option slot — matches AnswerCard colours
const OPTION_ACCENTS = [
  'bg-violet-500',
  'bg-indigo-500',
  'bg-cyan-500',
  'bg-teal-500',
  'bg-amber-500',
  'bg-rose-500',
];

export default function QuizEditor() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz]                   = useState(null);
  const [loading, setLoading]             = useState(true);
  const [showForm, setShowForm]           = useState(false);
  const [showBulk, setShowBulk]           = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [panel, setPanel]                 = useState(null); // 'qr' | 'live'

  useEffect(() => {
    api.get(`/quizzes/${quizId}`)
      .then(({ data }) => setQuiz(data.quiz))
      .finally(() => setLoading(false));
  }, [quizId]);

  const handleSaveQuestion = (question) => {
    if (editingQuestion) {
      setQuiz(q => ({ ...q, questions: q.questions.map(qn => qn._id === question._id ? question : qn) }));
    } else {
      setQuiz(q => ({ ...q, questions: [...q.questions, question] }));
    }
    setShowForm(false);
    setEditingQuestion(null);
  };

  const handleBulkDone = (newQuestions) => {
    setQuiz(q => ({ ...q, questions: [...q.questions, ...newQuestions] }));
    setShowBulk(false);
  };

  const deleteQuestion = async (questionId) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.delete(`/questions/${questionId}`);
      setQuiz(q => ({ ...q, questions: q.questions.filter(qn => qn._id !== questionId) }));
      if (selectedQuestion?._id === questionId) { setSelectedQuestion(null); setPanel(null); }
      toast.success('Question deleted');
    } catch {
      toast.error('Failed to delete question');
    }
  };

  const toggleQuestion = async (question) => {
    try {
      const { data } = await api.patch(`/questions/${question._id}/toggle`);
      setQuiz(q => ({
        ...q,
        questions: q.questions.map(qn =>
          qn._id === question._id ? { ...qn, isOpen: data.isOpen } : qn
        ),
      }));
    } catch {
      toast.error('Failed to toggle question');
    }
  };

  const openPanel = (question, type) => {
    setSelectedQuestion(question);
    setPanel(panel === type && selectedQuestion?._id === question._id ? null : type);
  };

  if (loading) return <Loader />;
  if (!quiz)   return <div className="p-8 text-gray-500">Quiz not found</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto">

      {/* ── Header ── */}
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/admin/quizzes')} className="btn-ghost p-2">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-white">{quiz.title}</h1>
          <p className="text-gray-500 text-sm mt-0.5">
            {quiz.questions?.length || 0} questions
            {quiz.timerEnabled && <span className="ml-2 text-brand-400">· Timer enabled</span>}
          </p>
        </div>
        <button
          onClick={() => navigate(`/admin/quizzes/${quizId}/analytics`)}
          className="btn-ghost flex items-center gap-2 text-sm"
        >
          <BarChart2 size={15} /> Analytics
        </button>
        <button
          onClick={() => { setShowBulk(b => !b); setShowForm(false); setEditingQuestion(null); }}
          className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white font-semibold px-4 py-2 rounded-xl text-sm transition-all"
        >
          <Upload size={14} /> Bulk Upload
        </button>
        <button
          onClick={() => { setShowForm(true); setShowBulk(false); setEditingQuestion(null); }}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={15} /> Add Question
        </button>
      </div>

      <div className="grid grid-cols-3 gap-6">

        {/* ── Question list ── */}
        <div className="col-span-2 space-y-4">

          <AnimatePresence>
            {showBulk && (
              <BulkUpload
                key="bulk"
                quizId={quizId}
                onDone={handleBulkDone}
                onCancel={() => setShowBulk(false)}
              />
            )}
            {showForm && (
              <QuestionForm
                key="form"
                quizId={quizId}
                question={editingQuestion}
                onSave={handleSaveQuestion}
                onCancel={() => { setShowForm(false); setEditingQuestion(null); }}
              />
            )}
          </AnimatePresence>

          {quiz.questions?.length === 0 && !showForm ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="card text-center py-16 text-gray-600"
            >
              <Plus size={32} className="mx-auto mb-3 text-gray-700" />
              No questions yet — click <span className="text-brand-400 font-medium">Add Question</span> to start
            </motion.div>
          ) : (
            quiz.questions?.map((q, i) => {
              const isSelected = selectedQuestion?._id === q._id;
              return (
                <motion.div
                  key={q._id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, type: 'spring', stiffness: 260, damping: 24 }}
                  className={`bg-gray-900 border rounded-2xl overflow-hidden transition-all duration-200
                    ${isSelected ? 'border-brand-600 shadow-lg shadow-brand-900/30' : 'border-gray-800 hover:border-gray-700'}`}
                >
                  {/* top accent bar — shows open/closed status */}
                  <div className={`h-1 w-full ${q.isOpen ? 'bg-emerald-500' : 'bg-gray-700'}`} />

                  <div className="p-5">
                    {/* row 1: number + question text + status */}
                    <div className="flex items-start gap-4">
                      {/* number badge */}
                      <span className="flex-shrink-0 w-8 h-8 rounded-xl bg-gray-800 text-gray-400 text-sm font-bold flex items-center justify-center mt-0.5">
                        {i + 1}
                      </span>

                      <div className="flex-1 min-w-0">
                        <p className="text-white font-semibold text-base leading-snug">
                          {q.text}
                        </p>

                        {/* meta row */}
                        <div className="flex items-center flex-wrap gap-2 mt-2">
                          <span className="text-xs font-medium text-gray-500 bg-gray-800 px-2.5 py-0.5 rounded-full uppercase tracking-wide">
                            {q.type === 'mcq' ? 'Multiple Choice' : 'Text'}
                          </span>

                          {q.timerSeconds && (
                            <span className="flex items-center gap-1 text-xs text-gray-600">
                              <Clock size={11} /> {q.timerSeconds}s
                            </span>
                          )}

                          <span className={`flex items-center gap-1 text-xs font-semibold
                            ${q.isOpen ? 'text-emerald-400' : 'text-gray-600'}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${q.isOpen ? 'bg-emerald-400' : 'bg-gray-600'}`} />
                            {q.isOpen ? 'Open' : 'Closed'}
                          </span>
                        </div>
                      </div>

                      {/* status toggle — prominent on the right */}
                      <button
                        onClick={() => toggleQuestion(q)}
                        title={q.isOpen ? 'Close question' : 'Open question'}
                        className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all
                          ${q.isOpen
                            ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25'
                            : 'bg-gray-800 text-gray-500 hover:text-gray-300 hover:bg-gray-700'}`}
                      >
                        {q.isOpen
                          ? <><ToggleRight size={14} /> Open</>
                          : <><ToggleLeft  size={14} /> Closed</>
                        }
                      </button>
                    </div>

                    {/* row 2: options preview pills */}
                    {q.type === 'mcq' && q.options?.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-2 pl-12">
                        {q.options.map((opt, oi) => (
                          <div
                            key={oi}
                            className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg
                              ${oi === q.correctOptionIndex
                                ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-600/40'
                                : 'bg-gray-800 text-gray-400'}`}
                          >
                            <span className={`w-2 h-2 rounded-sm flex-shrink-0 ${OPTION_ACCENTS[oi % OPTION_ACCENTS.length]}`} />
                            {opt.text}
                            {oi === q.correctOptionIndex && <Check size={11} className="text-emerald-400 ml-0.5" />}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* row 3: action buttons */}
                    <div className="mt-4 pt-4 border-t border-gray-800/60 flex items-center justify-between pl-12">
                      {/* left: view actions */}
                      <div className="flex items-center gap-1">
                        <ActionBtn
                          active={isSelected && panel === 'qr'}
                          onClick={() => openPanel(q, 'qr')}
                          title="QR Code"
                          icon={<QrCode size={14} />}
                          label="QR Code"
                        />
                        <ActionBtn
                          active={isSelected && panel === 'live'}
                          onClick={() => openPanel(q, 'live')}
                          title="Live Responses"
                          icon={<BarChart2 size={14} />}
                          label="Live"
                        />
                        <ActionBtn
                          onClick={() => navigate(`/admin/quizzes/${quizId}/questions/${q._id}/analytics`)}
                          title="Full Analytics"
                          icon={<TrendingUp size={14} />}
                          label="Analytics"
                          accent="violet"
                        />
                      </div>

                      {/* right: edit / delete */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setEditingQuestion(q); setShowForm(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gray-500 hover:text-brand-400 hover:bg-gray-800 transition-all"
                        >
                          <Edit2 size={13} /> Edit
                        </button>
                        <button
                          onClick={() => deleteQuestion(q._id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gray-600 hover:text-red-400 hover:bg-red-900/20 transition-all"
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* ── Side panel: QR or Live Dashboard ── */}
        <div className="col-span-1">
          <AnimatePresence mode="wait">
            {panel && selectedQuestion ? (
              <motion.div
                key={`${panel}-${selectedQuestion._id}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ type: 'spring', stiffness: 300, damping: 28 }}
                className="card sticky top-6"
              >
                {panel === 'qr' ? (
                  <>
                    <h4 className="text-white font-semibold mb-1 text-sm">QR Code</h4>
                    <p className="text-xs text-gray-600 mb-4 leading-snug line-clamp-2">{selectedQuestion.text}</p>
                    <QRDisplay
                      question={selectedQuestion}
                      onRegenerate={(qrCode) => {
                        setSelectedQuestion(q => ({ ...q, qrCode }));
                        setQuiz(quiz => ({
                          ...quiz,
                          questions: quiz.questions.map(q =>
                            q._id === selectedQuestion._id ? { ...q, qrCode } : q
                          ),
                        }));
                      }}
                    />
                    <p className="text-[10px] text-gray-700 text-center mt-3 break-all leading-relaxed">
                      {selectedQuestion.accessUrl}
                    </p>
                  </>
                ) : (
                  <>
                    <h4 className="text-white font-semibold mb-1 text-sm">Live Responses</h4>
                    <p className="text-xs text-gray-600 mb-4 leading-snug line-clamp-2">{selectedQuestion.text}</p>
                    <LiveDashboard questionId={selectedQuestion._id} question={selectedQuestion} />
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="card text-center py-10 border-dashed"
              >
                <QrCode size={28} className="mx-auto mb-2 text-gray-700" />
                <p className="text-gray-600 text-sm">Click <span className="text-brand-400">QR Code</span> or <span className="text-brand-400">Live</span> on any question</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}

/* ── small reusable action button ── */
function ActionBtn({ icon, label, title, onClick, active = false, accent = 'brand' }) {
  const activeClass  = accent === 'violet'
    ? 'bg-violet-700 text-white'
    : 'bg-brand-700 text-white';
  const hoverClass   = accent === 'violet'
    ? 'hover:text-violet-400 hover:bg-gray-800'
    : 'hover:text-brand-400 hover:bg-gray-800';

  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all
        ${active ? activeClass : `text-gray-500 ${hoverClass}`}`}
    >
      {icon} {label}
    </button>
  );
}
