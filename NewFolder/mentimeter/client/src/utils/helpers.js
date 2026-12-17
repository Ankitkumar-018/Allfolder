export const getOrCreateSessionId = () => {
  let id = sessionStorage.getItem('sessionId');
  if (!id) { id = crypto.randomUUID(); sessionStorage.setItem('sessionId', id); }
  return id;
};

export const formatTime = (ms) => {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
};

export const OPTION_COLORS = [
  'bg-violet-600 hover:bg-violet-700',
  'bg-indigo-600 hover:bg-indigo-700',
  'bg-blue-600 hover:bg-blue-700',
  'bg-cyan-600 hover:bg-cyan-700',
  'bg-teal-600 hover:bg-teal-700',
  'bg-emerald-600 hover:bg-emerald-700',
];

export const OPTION_BORDER_COLORS = [
  'border-violet-500',
  'border-indigo-500',
  'border-blue-500',
  'border-cyan-500',
  'border-teal-500',
  'border-emerald-500',
];
