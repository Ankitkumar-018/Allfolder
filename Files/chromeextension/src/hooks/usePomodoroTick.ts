import { useEffect, useState } from 'react';
import { usePomodoroStore } from '@/store/pomodoroStore';

/** Re-renders every second while the pomodoro timer is running and
 * advances the phase locally if the background alarm hasn't fired yet
 * (e.g. the service worker was suspended). */
export function usePomodoroTick(): number {
  const isRunning = usePomodoroStore((s) => s.isRunning);
  const secondsRemainingNow = usePomodoroStore((s) => s.secondsRemainingNow);
  const tickCompleteIfDue = usePomodoroStore((s) => s.tickCompleteIfDue);
  const [seconds, setSeconds] = useState(secondsRemainingNow());

  useEffect(() => {
    setSeconds(secondsRemainingNow());
    if (!isRunning) return;
    const interval = setInterval(() => {
      const remaining = secondsRemainingNow();
      setSeconds(remaining);
      if (remaining <= 0) tickCompleteIfDue();
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, secondsRemainingNow, tickCompleteIfDue]);

  return seconds;
}
