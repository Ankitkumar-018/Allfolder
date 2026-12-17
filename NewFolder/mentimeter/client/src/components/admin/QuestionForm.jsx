import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';

const DEFAULT_FORM = {
  text: '',
  type: 'mcq',
  options: [
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ],
  correctOptionIndex: 0,
  timerSeconds: 30,
};

export default function QuestionForm({ quizId, question, onSave, onCancel }) {
  const [form, setForm] = useState(question ? {
    text: question.text,
    type: question.type,
    options: question.options?.map(o => ({ text: o.text, isCorrect: o.isCorrect })) || DEFAULT_FORM.options,
    correctOptionIndex: question.correctOptionIndex ?? 0,
    timerSeconds: question.timerSeconds || 30,
  } : DEFAULT_FORM);
  const [saving, setSaving] = useState(false);

  const setOption = (i, field, value) => {
    const opts = [...form.options];
    opts[i] = { ...opts[i], [field]: value };
    setForm({ ...form, options: opts });
  };

  const setCorrect = (i) => setForm({ ...form, correctOptionIndex: i });

  const addOption = () => {
    if (form.options.length >= 6) return toast.error('Max 6 options allowed');
    setForm({ ...form, options: [...form.options, { text: '', isCorrect: false }] });
  };

  const removeOption = (i) => {
    if (form.options.length <= 2) return toast.error('Minimum 2 options required');
    const opts = form.options.filter((_, idx) => idx !== i);
    setForm({ ...form, options: opts, correctOptionIndex: Math.min(form.correctOptionIndex, opts.length - 1) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.text.trim()) return toast.error('Question text is required');
    if (form.type === 'mcq' && form.options.some(o => !o.text.trim())) return toast.error('All options must have text');

    setSaving(true);
    try {
      const payload = { ...form };
      if (payload.type === 'text') payload.options = [];
      let data;
      if (question) {
        ({ data } = await api.put(`/questions/${question._id}`, payload));
      } else {
        ({ data } = await api.post(`/questions/quiz/${quizId}`, payload));
      }
      toast.success(question ? 'Question updated' : 'Question created');
      onSave(data.question);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save question');
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      onSubmit={handleSubmit}
      className="card space-y-5"
    >
      <h3 className="text-white font-semibold text-base">{question ? 'Edit Question' : 'New Question'}</h3>

      <div>
        <label className="text-sm text-gray-400 mb-1.5 block">Question Text</label>
        <textarea
          className="input resize-none"
          rows={2}
          placeholder="What is the capital of France?"
          value={form.text}
          onChange={e => setForm({ ...form, text: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-gray-400 mb-1.5 block">Type</label>
          <select
            className="input"
            value={form.type}
            onChange={e => setForm({ ...form, type: e.target.value })}
          >
            <option value="mcq">Multiple Choice</option>
            <option value="text">Text Answer</option>
          </select>
        </div>
        <div>
          <label className="text-sm text-gray-400 mb-1.5 block">Timer (seconds)</label>
          <input
            type="number"
            className="input"
            value={form.timerSeconds}
            min={5}
            max={300}
            onChange={e => setForm({ ...form, timerSeconds: Number(e.target.value) })}
          />
        </div>
      </div>

      {form.type === 'mcq' && (
        <div>
          <label className="text-sm text-gray-400 mb-2 block">Options <span className="text-gray-600">(click star to mark correct)</span></label>
          <AnimatePresence>
            {form.options.map((opt, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center gap-2 mb-2"
              >
                <button
                  type="button"
                  onClick={() => setCorrect(i)}
                  className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all
                    ${form.correctOptionIndex === i ? 'bg-emerald-500 text-white' : 'bg-gray-800 text-gray-600 hover:text-gray-400'}`}
                >
                  <Check size={13} />
                </button>
                <input
                  className="input py-2 text-sm"
                  placeholder={`Option ${i + 1}`}
                  value={opt.text}
                  onChange={e => setOption(i, 'text', e.target.value)}
                />
                <button type="button" onClick={() => removeOption(i)} className="flex-shrink-0 p-1.5 rounded-lg hover:bg-red-900/30 text-gray-600 hover:text-red-400 transition-colors">
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
          <button type="button" onClick={addOption} className="mt-1 btn-ghost text-sm flex items-center gap-1.5 text-brand-400">
            <Plus size={14} /> Add Option
          </button>
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={saving} className="btn-primary">
          {saving ? 'Saving...' : question ? 'Update Question' : 'Create Question'}
        </button>
        <button type="button" onClick={onCancel} className="btn-ghost">Cancel</button>
      </div>
    </motion.form>
  );
}
