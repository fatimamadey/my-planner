'use client';

import { useMemo } from 'react';
import { CalendarEvent, Task, EVENT_COLOR_MAP } from '@/lib/types';
import { dateToISO } from '@/lib/store';

interface MonthViewProps {
  monthGrid: Date[][];
  selectedDate: Date;
  selectedDateISO: string;
  events: CalendarEvent[];
  tasks: Task[];
  onDateSelect: (date: Date) => void;
  onSwitchToDay: (date: Date) => void;
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function MonthView({
  monthGrid,
  selectedDate,
  selectedDateISO,
  events,
  tasks,
  onDateSelect,
  onSwitchToDay,
}: MonthViewProps) {
  const todayISO = useMemo(() => new Date().toISOString().split('T')[0], []);
  const currentMonth = selectedDate.getMonth();

  // Build lookup maps for events and tasks by date
  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((e) => {
      const list = map.get(e.date) ?? [];
      list.push(e);
      map.set(e.date, list);
    });
    return map;
  }, [events]);

  const taskCountByDate = useMemo(() => {
    const map = new Map<string, { total: number; done: number }>();
    tasks.forEach((t) => {
      const entry = map.get(t.dailyDate) ?? { total: 0, done: 0 };
      entry.total++;
      if (t.status === 'done') entry.done++;
      map.set(t.dailyDate, entry);
    });
    return map;
  }, [tasks]);

  return (
    <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
      {/* Day name headers */}
      <div className="grid grid-cols-7 mb-2">
        {DAY_NAMES.map((name) => (
          <div key={name} className="text-center text-[10px] text-text-light font-medium uppercase py-1">
            {name}
          </div>
        ))}
      </div>

      {/* Date grid */}
      <div className="grid grid-cols-7 gap-px bg-border/30 rounded-xl overflow-hidden">
        {monthGrid.flat().map((date, i) => {
          const iso = dateToISO(date);
          const isCurrentMonth = date.getMonth() === currentMonth;
          const isToday = iso === todayISO;
          const isSelected = iso === selectedDateISO;
          const dayEvents = eventsByDate.get(iso) ?? [];
          const taskCount = taskCountByDate.get(iso);

          return (
            <div
              key={i}
              className={`bg-bg min-h-[90px] p-1.5 cursor-pointer transition-colors ${
                isCurrentMonth ? '' : 'opacity-40'
              } ${isSelected ? 'ring-2 ring-inset ring-accent-1/40' : 'hover:bg-accent-1/5'}`}
              onClick={() => onDateSelect(date)}
              onDoubleClick={() => onSwitchToDay(date)}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs w-6 h-6 flex items-center justify-center rounded-full ${
                  isToday
                    ? 'bg-accent-1 text-white font-bold'
                    : 'text-text'
                }`}>
                  {date.getDate()}
                </span>
                {taskCount && taskCount.total > 0 && (
                  <span className="text-[9px] text-text-light">
                    {taskCount.done}/{taskCount.total}
                  </span>
                )}
              </div>

              {/* Event indicators */}
              <div className="mt-1 space-y-0.5">
                {dayEvents.slice(0, 3).map((event) => (
                  <div
                    key={event.id}
                    className="text-[9px] px-1 py-0.5 rounded truncate"
                    style={{
                      backgroundColor: EVENT_COLOR_MAP[event.color] + '20',
                      color: EVENT_COLOR_MAP[event.color],
                    }}
                  >
                    {event.title}
                  </div>
                ))}
                {dayEvents.length > 3 && (
                  <p className="text-[9px] text-text-light px-1">+{dayEvents.length - 3} more</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
