import { motion } from 'framer-motion';

export default function Loader({ fullscreen = false }) {
  const wrap = fullscreen
    ? 'fixed inset-0 bg-gray-950 flex items-center justify-center z-50'
    : 'flex items-center justify-center py-12';

  return (
    <div className={wrap}>
      <motion.div
        className="flex gap-2"
        initial="start"
        animate="end"
      >
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-3 h-3 rounded-full bg-brand-500"
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
          />
        ))}
      </motion.div>
    </div>
  );
}
