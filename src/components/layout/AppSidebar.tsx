'use client';

import { useRef, useMemo } from 'react';
import { exportData, importData, dateToISO } from '@/lib/store';
import type { GoogleEvent } from '@/hooks/useGoogleCalendar';
import type { DailyReflection } from '@/lib/types';

interface AppSidebarProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  googleEvents?: GoogleEvent[];
  todayReflection?: DailyReflection;
  tasksDone?: number;
  tasksTotal?: number;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function AppSidebar({
  selectedDate,
  onDateSelect,
  googleEvents = [],
  todayReflection,
  tasksDone = 0,
  tasksTotal = 0,
}: AppSidebarProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-planner-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        importData(ev.target?.result as string);
        window.location.reload();
      } catch {
        alert('Invalid file format');
      }
    };
    reader.readAsText(file);
  };

  const todayISO = useMemo(() => new Date().toISOString().split('T')[0], []);
  const selectedISO = dateToISO(selectedDate);

  // Mini month calendar grid
  const miniMonth = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dayOfWeek = firstDay.getDay();
    const startOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    const cells: (number | null)[] = [];
    for (let i = 0; i < startOffset; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);

    return { year, month, cells };
  }, [selectedDate]);

  const monthLabel = selectedDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  // Upcoming events (non all-day, sorted by start)
  const upcoming = googleEvents
    .filter((e) => !e.allDay)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const formatTime = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    const ampm = h >= 12 ? 'p' : 'a';
    const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return m > 0 ? `${hr}:${m.toString().padStart(2, '0')}${ampm}` : `${hr}${ampm}`;
  };

  return (
    <aside className="w-52 bg-card border-r border-border flex flex-col min-h-screen p-4 flex-shrink-0 overflow-y-auto custom-scrollbar">
      <div className="mb-4 px-1">
        <h1 className="text-lg font-bold text-accent-2">☕ my planner</h1>
      </div>

      {/* Mini month calendar */}
      <div className="mb-4">
        <p className="text-[10px] text-text-light font-medium uppercase mb-2 px-1">{monthLabel}</p>
        <div className="grid grid-cols-7 gap-px">
          {DAY_LABELS.map((label, i) => (
            <div key={i} className="text-[9px] text-text-light/50 text-center py-0.5">{label}</div>
          ))}
          {miniMonth.cells.map((day, i) => {
            if (day === null) return <div key={i} />;
            const dateStr = `${miniMonth.year}-${(miniMonth.month + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
            const isToday = dateStr === todayISO;
            const isSelected = dateStr === selectedISO;

            return (
              <button
                key={i}
                onClick={() => onDateSelect(new Date(miniMonth.year, miniMonth.month, day))}
                className={`text-[10px] w-full aspect-square rounded-md flex items-center justify-center transition-colors ${
                  isToday
                    ? 'bg-accent-1 text-white font-bold'
                    : isSelected
                    ? 'bg-accent-3/30 text-text font-medium'
                    : 'text-text-light hover:bg-accent-1/10'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>

      {/* Intention */}
      {todayReflection?.intention && (
        <div className="mb-4 px-1">
          <p className="text-[10px] text-text-light font-medium uppercase mb-1">Today&apos;s Intention</p>
          <p className="text-xs text-accent-2 italic leading-relaxed">
            &ldquo;{todayReflection.intention}&rdquo;
          </p>
        </div>
      )}

      {/* Task progress */}
      {tasksTotal > 0 && (
        <div className="mb-4 px-1">
          <p className="text-[10px] text-text-light font-medium uppercase mb-1">Tasks</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-border rounded-full overflow-hidden">
              <div
                className="h-full bg-accent-1 rounded-full transition-all"
                style={{ width: `${(tasksDone / tasksTotal) * 100}%` }}
              />
            </div>
            <span className="text-[10px] text-text-light">{tasksDone}/{tasksTotal}</span>
          </div>
        </div>
      )}

      {/* Google Calendar agenda */}
      {upcoming.length > 0 && (
        <div className="mb-4 px-1">
          <p className="text-[10px] text-text-light font-medium uppercase mb-2">Schedule</p>
          <div className="space-y-1.5">
            {upcoming.slice(0, 6).map((event) => (
              <div key={event.id} className="flex gap-2 items-start">
                <div
                  className="w-1 h-full min-h-[20px] rounded-full flex-shrink-0 mt-0.5"
                  style={{ backgroundColor: event.calendarColor }}
                />
                <div className="min-w-0">
                  <p className="text-[10px] text-text truncate">{event.title}</p>
                  <p className="text-[9px] text-text-light">
                    {formatTime(event.startTime)} - {formatTime(event.endTime)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Export/Import */}
      <div className="mt-auto pt-4 border-t border-border space-y-1">
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-2 py-2 rounded-xl text-xs text-text-light hover:bg-accent-1/10 hover:text-text transition-all w-full"
        >
          <span>📤</span> Export
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="flex items-center gap-2 px-2 py-2 rounded-xl text-xs text-text-light hover:bg-accent-1/10 hover:text-text transition-all w-full"
        >
          <span>📥</span> Import
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleImport}
          className="hidden"
        />
        <p className="text-[10px] text-text-light/30 px-2 pt-2">brewed with care</p>
      </div>
    </aside>
  );
}
