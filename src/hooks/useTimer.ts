'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

type TimerMode = 'work' | 'break';

export function useTimer(workMinutes = 25, breakMinutes = 5) {
  const [secondsLeft, setSecondsLeft] = useState(workMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState<TimerMode>('work');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!isRunning) {
      clearTimer();
      return;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          // Switch modes
          const nextMode: TimerMode = mode === 'work' ? 'break' : 'work';
          setMode(nextMode);
          setIsRunning(false);
          clearTimer();
          return nextMode === 'work' ? workMinutes * 60 : breakMinutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return clearTimer;
  }, [isRunning, mode, workMinutes, breakMinutes, clearTimer]);

  const start = useCallback(() => setIsRunning(true), []);
  const pause = useCallback(() => setIsRunning(false), []);
  const reset = useCallback(() => {
    setIsRunning(false);
    setMode('work');
    setSecondsLeft(workMinutes * 60);
  }, [workMinutes]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const progress = mode === 'work'
    ? 1 - secondsLeft / (workMinutes * 60)
    : 1 - secondsLeft / (breakMinutes * 60);

  return { display, isRunning, mode, progress, start, pause, reset };
}
