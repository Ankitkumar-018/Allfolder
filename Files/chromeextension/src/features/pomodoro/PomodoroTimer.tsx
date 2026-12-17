import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { usePomodoroStore } from '@/store/pomodoroStore';
import { useSettingsStore } from '@/store/settingsStore';
import { usePomodoroTick } from '@/hooks/usePomodoroTick';
import { cn } from '@/utils/cn';

const PHASE_LABEL = {
  work: 'Focus',
  'short-break': 'Short break',
  'long-break': 'Long break',
} as const;

export function PomodoroTimer({ compact = false }: { compact?: boolean }) {
  const { phase, isRunning, sessionsCompleted, start, pause, reset, skip } =
    usePomodoroStore();
  const pomodoroSettings = useSettingsStore((s) => s.settings.pomodoro);
  const seconds = usePomodoroTick();

  const totalSeconds =
    phase === 'work'
      ? pomodoroSettings.workMinutes * 60
      : phase === 'short-break'
        ? pomodoroSettings.shortBreakMinutes * 60
        : pomodoroSettings.longBreakMinutes * 60;

  const progress = 1 - seconds / totalSeconds;
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = (seconds % 60).toString().padStart(2, '0');

  const radius = compact ? 42 : 64;
  const stroke = compact ? 5 : 7;
  const size = radius * 2 + stroke;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={cn('relative', phase !== 'work' && 'opacity-90')}
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
            className="fill-none stroke-zinc-100 dark:stroke-zinc-800"
          />
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            strokeLinecap="round"
            className={cn(
              'fill-none',
              phase === 'work' ? 'stroke-brand-500' : 'stroke-emerald-500',
            )}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={cn(
              'font-semibold text-zinc-800 dark:text-zinc-100',
              compact ? 'text-lg' : 'text-3xl',
            )}
          >
            {minutes}:{secs}
          </span>
          <span className="text-[11px] text-zinc-400">{PHASE_LABEL[phase]}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button size={compact ? 'sm' : 'md'} variant="secondary" onClick={reset}>
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
        <Button
          size={compact ? 'sm' : 'md'}
          onClick={() => (isRunning ? pause() : start())}
        >
          {isRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          {isRunning ? 'Pause' : 'Start'}
        </Button>
        <Button size={compact ? 'sm' : 'md'} variant="secondary" onClick={skip}>
          <SkipForward className="h-3.5 w-3.5" />
        </Button>
      </div>

      <p className="text-xs text-zinc-400">
        {sessionsCompleted} sessions completed today
      </p>
    </div>
  );
}
