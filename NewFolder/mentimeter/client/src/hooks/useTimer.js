import { useState, useEffect, useRef } from 'react';

export const useTimer = (initialSeconds, onExpire) => {
  const [seconds, setSeconds] = useState(initialSeconds);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  const start = () => setRunning(true);
  const stop = () => setRunning(false);
  const reset = (s = initialSeconds) => { setRunning(false); setSeconds(s); };

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          setRunning(false);
          onExpire?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  const progress = initialSeconds ? ((initialSeconds - seconds) / initialSeconds) * 100 : 0;

  return { seconds, running, progress, start, stop, reset };
};
