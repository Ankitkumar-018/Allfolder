import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Download, X, CheckCircle, AlertCircle, FileText, Trash2, AlertTriangle, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../services/api';

/* ── sample CSV content ─────────────────────────────────────────── */
const SAMPLE_CSV = `Question,Type,Option A,Option B,Option C,Option D,Correct (A/B/C/D),Timer (seconds)
What is 2 + 2?,mcq,1,2,4,8,C,30
What is the capital of India?,mcq,Mumbai,Delhi,Chennai,Bangalore,B,30
Name the first high-level programming language.,mcq,Fortran,COBOL,Assembly,BASIC,A,45
Describe what you understand by recursion.,text,,,,,,60
`;

const LETTER_TO_INDEX = { A: 0, B: 1, C: 2, D: 3 };

/* ── CSV parser ──────────────────────────────────────────────────── */
function parseCSV(text) {
  const lines = text.trim().split('\n').filter(Boolean);
  if (lines.length < 2) throw new Error('CSV must have a header row and at least one question.');

  const rows = lines.slice(1);
  const questions = [];
  const errors = [];

  rows.forEach((line, i) => {
    const cols = [];
    let cur = '', inQ = false;
    for (let c = 0; c < line.length; c++) {
      if (line[c] === '"') { inQ = !inQ; continue; }
      if (line[c] === ',' && !inQ) { cols.push(cur.trim()); cur = ''; continue; }
      cur += line[c];
    }
    cols.push(cur.trim());

    const [qText, type, optA, optB, optC, optD, correct, timer] = cols;
    const rowNum = i + 2;

    if (!qText) { errors.push(`Row ${rowNum}: question text is empty`); return; }

    const qType = (type || 'mcq').toLowerCase().trim();
    if (!['mcq', 'text'].includes(qType)) {
      errors.push(`Row ${rowNum}: type must be "mcq" or "text", got "${type}"`); return;
    }

    if (qType === 'mcq') {
      const opts = [optA, optB, optC, optD].filter(Boolean);
      if (opts.length < 2) { errors.push(`Row ${rowNum}: MCQ needs at least 2 options`); return; }
      const correctLetter = (correct || '').toUpperCase().trim();
      if (!Object.prototype.hasOwnProperty.call(LETTER_TO_INDEX, correctLetter)) {
        errors.push(`Row ${rowNum}: Correct must be A, B, C, or D`); return;
      }
      const correctIndex = LETTER_TO_INDEX[correctLetter];
      if (correctIndex >= opts.length) {
        errors.push(`Row ${rowNum}: Correct option "${correctLetter}" doesn't exist (only ${opts.length} options)`); return;
      }
      questions.push({
        text: qText, type: 'mcq',
        options: opts.map((t, idx) => ({ text: t, isCorrect: idx === correctIndex })),
        correctOptionIndex: correctIndex,
        timerSeconds: parseInt(timer) || 30,
      });
    } else {
      questions.push({ text: qText, type: 'text', options: [], timerSeconds: parseInt(timer) || 30 });
    }
  });

  return { questions, errors };
}

/* ═══════════════════════════════════════════════════════════════════ */
export default function BulkUpload({ onDone, onCancel }) {
  const navigate = useNavigate();
  const fileRef  = useRef(null);

  const [lectureTitle, setLectureTitle] = useState('');
  const [parsed,       setParsed]       = useState(null);
  const [fileName,     setFileName]     = useState('');
  const [uploading,    setUploading]    = useState(false);
  const [duplicate,    setDuplicate]    = useState(null); // { message, existingId }

  const downloadSample = () => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = 'sample_questions.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        setParsed(parseCSV(ev.target.result));
      } catch (err) {
        toast.error(err.message);
      }
    };
    reader.readAsText(file);
  };

  const resetFile = () => {
    setParsed(null); setFileName('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleUpload = async () => {
    if (!lectureTitle.trim()) return toast.error('Please enter a lecture title');
    if (!parsed?.questions?.length) return toast.error('Please choose a CSV file with valid questions');
    setDuplicate(null);
    setUploading(true);
    try {
      const { data } = await api.post('/quizzes/bulk-create', {
        title: lectureTitle.trim(),
        questions: parsed.questions,
      });
      toast.success(`Lecture quiz created with ${data.count} question${data.count !== 1 ? 's' : ''}!`);
      onDone(data.quiz);
    } catch (err) {
      if (err.response?.status === 409) {
        setDuplicate({ message: err.response.data.message, existingId: err.response.data.existingId });
      } else {
        toast.error(err.response?.data?.message || 'Upload failed');
      }
    } finally {
      setUploading(false);
    }
  };

  const canUpload = lectureTitle.trim().length > 0 && parsed?.questions?.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-gray-900/80 border border-gray-800/80 rounded-3xl p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-violet-600/20 rounded-xl flex items-center justify-center">
            <Upload size={14} className="text-violet-400" />
          </div>
          <h3 className="text-white font-black text-lg">Bulk Create Lecture Quiz</h3>
        </div>
        <button onClick={onCancel} className="w-7 h-7 rounded-lg bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-500 hover:text-white transition-colors">
          <X size={14} />
        </button>
      </div>

      {/* Step 1: Lecture title */}
      <div className="bg-gray-800/40 rounded-2xl p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Step 1 — Lecture Title</p>
        <input
          className="w-full bg-gray-800/60 border border-gray-700/60 text-white placeholder-gray-600
            rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500
            focus:border-transparent transition-all hover:border-gray-600"
          placeholder="e.g. JavaScript Fundamentals — Week 3"
          value={lectureTitle}
          onChange={e => { setLectureTitle(e.target.value); setDuplicate(null); }}
        />
      </div>

      {/* Step 2: Download sample */}
      <div className="bg-gray-800/40 rounded-2xl p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Step 2 — Download the CSV template</p>
        <button
          onClick={downloadSample}
          className="flex items-center gap-2.5 bg-gray-700 hover:bg-gray-600 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-all"
        >
          <Download size={14} /> Sample CSV Format
        </button>
        <p className="text-[11px] text-gray-600 mt-2 leading-relaxed">
          Columns: <span className="text-gray-400">Question · Type (mcq/text) · Option A–D · Correct (A/B/C/D) · Timer (seconds)</span>
        </p>
      </div>

      {/* Step 3: Choose file */}
      <div className="bg-gray-800/40 rounded-2xl p-4">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Step 3 — Choose your CSV file</p>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 bg-brand-600 hover:bg-brand-500 text-white font-semibold px-4 py-2.5 rounded-xl text-sm cursor-pointer transition-all">
            <FileText size={14} /> Choose File
            <input ref={fileRef} type="file" accept=".csv" onChange={handleFile} className="hidden" />
          </label>
          {fileName ? (
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-sm text-gray-300 truncate">{fileName}</span>
              <button onClick={resetFile} className="flex-shrink-0 text-gray-600 hover:text-red-400 transition-colors">
                <Trash2 size={13} />
              </button>
            </div>
          ) : (
            <span className="text-sm text-gray-600">No file chosen</span>
          )}
        </div>
      </div>

      {/* Duplicate warning */}
      <AnimatePresence>
        {duplicate && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97 }}
            className="bg-amber-900/20 border border-amber-700/50 rounded-2xl p-4 flex items-start gap-3"
          >
            <AlertTriangle size={18} className="text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-amber-300 mb-1">Lecture Already Exists</p>
              <p className="text-xs text-amber-400/80 leading-relaxed">{duplicate.message}</p>
              {duplicate.existingId && (
                <button
                  onClick={() => navigate(`/admin/quizzes/${duplicate.existingId}`)}
                  className="mt-2 flex items-center gap-1.5 text-xs text-brand-400 hover:text-brand-300 font-medium transition-colors"
                >
                  <ExternalLink size={11} /> Open existing lecture
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CSV preview */}
      <AnimatePresence>
        {parsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden space-y-3"
          >
            {parsed.errors.length > 0 && (
              <div className="bg-red-900/20 border border-red-800/50 rounded-2xl p-4">
                <p className="text-xs font-semibold text-red-400 flex items-center gap-1.5 mb-2">
                  <AlertCircle size={12} /> {parsed.errors.length} error{parsed.errors.length !== 1 ? 's' : ''} found — these rows will be skipped
                </p>
                <ul className="space-y-1">
                  {parsed.errors.map((e, i) => <li key={i} className="text-xs text-red-400/80">{e}</li>)}
                </ul>
              </div>
            )}
            {parsed.questions.length > 0 && (
              <div className="bg-emerald-900/15 border border-emerald-800/40 rounded-2xl p-4">
                <p className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5 mb-3">
                  <CheckCircle size={12} /> {parsed.questions.length} question{parsed.questions.length !== 1 ? 's' : ''} ready
                </p>
                <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                  {parsed.questions.map((q, i) => (
                    <div key={i} className="flex items-start gap-2.5 bg-gray-900/50 rounded-xl px-3 py-2.5">
                      <span className="text-[10px] font-bold text-gray-600 mt-0.5 flex-shrink-0 w-5">Q{i + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white font-medium truncate">{q.text}</p>
                        <p className="text-[10px] text-gray-600 mt-0.5">
                          {q.type === 'mcq'
                            ? `${q.options.length} options · correct: ${['A','B','C','D'][q.correctOptionIndex]}`
                            : 'Text answer'}
                          {' · '}{q.timerSeconds}s
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upload button */}
      <motion.button
        whileHover={canUpload ? { scale: 1.02 } : {}}
        whileTap={canUpload ? { scale: 0.97 } : {}}
        onClick={handleUpload}
        disabled={uploading || !canUpload}
        className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all duration-200
          ${canUpload
            ? 'bg-gradient-to-r from-violet-600 to-brand-600 text-white shadow-lg shadow-brand-900/30 hover:from-violet-500 hover:to-brand-500'
            : 'bg-gray-800 text-gray-600 cursor-not-allowed'}`}
      >
        {uploading ? (
          <span className="flex items-center justify-center gap-2">
            <motion.span animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="inline-block">⟳</motion.span>
            Creating lecture quiz…
          </span>
        ) : canUpload
          ? `Create Lecture Quiz with ${parsed.questions.length} Question${parsed.questions.length !== 1 ? 's' : ''} →`
          : 'Fill in title & choose CSV to continue'}
      </motion.button>
    </motion.div>
  );
}
