'use client';

import { useMemo } from 'react';
import { CalendarEvent, Task, EVENT_COLOR_MAP } from '@/lib/types';
import { dateToISO } from '@/lib/store';

interface YearViewProps {
  yearMonths: Date[];
  selectedDate: Date;
  events: CalendarEvent[];
  tasks: Task[];
  onMonthClick: (date: Date) => void;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function getMiniMonthGrid(year: number, month: number): (number | null)[][] {
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const dayOfWeek = firstDay.getDay();
  const startOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1; // Monday-based

  const rows: (number | null)[][] = [];
  let day = 1 - startOffset;

  for (let row = 0; row < 6; row++) {
    const week: (number | null)[] = [];
    for (let col = 0; col < 7; col++) {
      if (day >= 1 && day <= daysInMonth) {
        week.push(day);
      } else {
        week.push(null);
      }
      day++;
    }
    // Skip empty trailing rows
    if (week.every((d) => d === null) && row > 0) break;
    rows.push(week);
  }
  return rows;
}

export default function YearView({ yearMonths, selectedDate, events, tasks, onMonthClick }: YearViewProps) {
  const todayISO = useMemo(() => new Date().toISOString().split('T')[0], []);
  const today = new Date();
  const year = selectedDate.getFullYear();

  // Build a set of dates that have events or tasks
  const activeDates = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => set.add(e.date));
    tasks.forEach((t) => set.add(t.dailyDate));
    return set;
  }, [events, tasks]);

  return (
    <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
      <div className="grid grid-cols-3 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
        {yearMonths.map((monthDate, monthIndex) => {
          const grid = getMiniMonthGrid(year, monthIndex);
          const monthName = monthDate.toLocaleDateString('en-US', { month: 'short' });
          const isCurrentMonth = today.getFullYear() === year && today.getMonth() === monthIndex;

          return (
            <div
              key={monthIndex}
              className={`cursor-pointer rounded-xl p-3 transition-all hover:bg-accent-1/5 ${
                isCurrentMonth ? 'bg-accent-1/5 ring-1 ring-accent-1/20' : ''
              }`}
              onClick={() => onMonthClick(monthDate)}
            >
              <h3 className={`text-xs font-semibold mb-2 ${
                isCurrentMonth ? 'text-accent-1' : 'text-text'
              }`}>
                {monthName}
              </h3>

              {/* Day name headers */}
              <div className="grid grid-cols-7 gap-px mb-1">
                {DAY_LABELS.map((label, i) => (
                  <div key={i} className="text-[8px] text-text-light/50 text-center">
                    {label}
                  </div>
                ))}
              </div>

              {/* Date grid */}
              {grid.map((week, rowIndex) => (
                <div key={rowIndex} className="grid grid-cols-7 gap-px">
                  {week.map((day, colIndex) => {
                    if (day === null) {
                      return <div key={colIndex} className="w-full aspect-square" />;
                    }
                    const dayStr = `${year}-${(monthIndex + 1).toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
                    const isToday = dayStr === todayISO;
                    const hasActivity = activeDates.has(dayStr);

                    return (
                      <div
                        key={colIndex}
                        className={`w-full aspect-square flex items-center justify-center rounded-sm text-[8px] ${
                          isToday
                            ? 'bg-accent-1 text-white font-bold'
                            : hasActivity
                            ? 'bg-accent-3/30 text-text'
                            : 'text-text-light/70'
                        }`}
                      >
                        {day}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
