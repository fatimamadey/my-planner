'use client';

import { ViewMode } from '@/lib/types';

interface CalendarHeaderProps {
  headerLabel: string;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  onNavigateBack: () => void;
  onNavigateForward: () => void;
  onGoToToday: () => void;
}

const viewModes: { mode: ViewMode; label: string }[] = [
  { mode: 'day', label: 'D' },
  { mode: 'week', label: 'W' },
  { mode: 'month', label: 'M' },
  { mode: 'year', label: 'Y' },
];

export default function CalendarHeader({
  headerLabel,
  viewMode,
  onViewModeChange,
  onNavigateBack,
  onNavigateForward,
  onGoToToday,
}: CalendarHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 py-3 border-b border-border flex-shrink-0">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          <button
            onClick={onNavigateBack}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-text-light hover:bg-accent-1/10 hover:text-text transition-colors text-sm"
          >
            &#8249;
          </button>
          <button
            onClick={onNavigateForward}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-text-light hover:bg-accent-1/10 hover:text-text transition-colors text-sm"
          >
            &#8250;
          </button>
        </div>
        <h2 className="text-sm font-semibold text-text">{headerLabel}</h2>
        <button
          onClick={onGoToToday}
          className="text-[10px] px-2 py-1 rounded-lg border border-border text-text-light hover:bg-accent-1/10 hover:text-text transition-colors"
        >
          Today
        </button>
      </div>

      <div className="flex bg-bg rounded-lg p-0.5">
        {viewModes.map(({ mode, label }) => (
          <button
            key={mode}
            onClick={() => onViewModeChange(mode)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
              viewMode === mode
                ? 'bg-accent-1 text-white'
                : 'text-text-light hover:text-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
