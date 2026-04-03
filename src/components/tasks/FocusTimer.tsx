'use client';

import { useTimer } from '@/hooks/useTimer';

export default function FocusTimer() {
  const { display, isRunning, mode, progress, start, pause, reset } = useTimer();

  return (
    <div className="bg-bg border border-border rounded-xl p-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-semibold text-text">Focus Timer</h3>
        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
          mode === 'work'
            ? 'bg-accent-1/15 text-accent-1'
            : 'bg-success/15 text-success'
        }`}>
          {mode === 'work' ? '🎯 Focus' : '☕ Break'}
        </span>
      </div>

      <div className="flex flex-col items-center py-3">
        <div className="relative w-24 h-24">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="42" fill="none" stroke="var(--border)" strokeWidth="6" />
            <circle
              cx="50" cy="50" r="42" fill="none"
              stroke={mode === 'work' ? 'var(--accent-1)' : 'var(--success)'}
              strokeWidth="6" strokeLinecap="round"
              strokeDasharray={`${progress * 264} 264`}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold text-text">{display}</span>
          </div>
        </div>
      </div>

      <div className="flex gap-1.5 justify-center">
        {!isRunning ? (
          <button
            onClick={start}
            className="bg-accent-1 text-white px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-accent-2 transition-colors"
          >
            {progress > 0 ? 'Resume' : 'Start'}
          </button>
        ) : (
          <button
            onClick={pause}
            className="bg-accent-3 text-text px-4 py-1.5 rounded-lg text-xs font-medium hover:bg-accent-3/80 transition-colors"
          >
            Pause
          </button>
        )}
        <button
          onClick={reset}
          className="border border-border text-text-light px-4 py-1.5 rounded-lg text-xs hover:bg-bg transition-colors"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
