import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare } from 'lucide-react';

const COLORS = [
  '#8b5cf6', '#6366f1', '#06b6d4', '#10b981',
  '#f59e0b', '#f43f5e', '#a78bfa', '#34d399',
  '#67e8f9', '#fb923c', '#e879f9', '#4ade80',
];

const MIN_FONT = 13;
const MAX_FONT = 52;

export default function WordCloud({ words = [], emptyText = 'Word cloud will appear here as students respond' }) {
  if (!words.length) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-10 text-gray-700">
        <MessageSquare size={28} />
        <p className="text-xs text-center max-w-[180px] leading-relaxed">{emptyText}</p>
      </div>
    );
  }

  const maxCount = Math.max(...words.map(w => w.count));

  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 p-4 min-h-[160px]">
      <AnimatePresence>
        {words.map(({ text, count }, i) => {
          const ratio = maxCount > 1 ? (count - 1) / (maxCount - 1) : 1;
          const fontSize = Math.round(MIN_FONT + ratio * (MAX_FONT - MIN_FONT));
          const color = COLORS[i % COLORS.length];
          const opacity = 0.5 + ratio * 0.5;

          return (
            <motion.span
              key={text}
              layout
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity, scale: 1 }}
              exit={{ opacity: 0, scale: 0.4 }}
              transition={{ type: 'spring', stiffness: 260, damping: 22, delay: i * 0.03 }}
              style={{ fontSize, color, lineHeight: 1.1 }}
              className="font-black cursor-default select-none leading-tight"
              title={`${count} response${count !== 1 ? 's' : ''}`}
            >
              {text}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
