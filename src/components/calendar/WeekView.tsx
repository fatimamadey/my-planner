'use client';

import { useMemo, useState, useEffect } from 'react';
import { CalendarEvent, EventColor } from '@/lib/types';
import { dateToISO } from '@/lib/store';
import EventBlock from './EventBlock';
import InlineEventInput from './InlineEventInput';

const START_HOUR = 6;
const END_HOUR = 23;
const HOUR_HEIGHT = 60;

interface WeekViewProps {
  weekDates: Date[];
  selectedDateISO: string;
  events: CalendarEvent[];
  onDateSelect: (date: Date) => void;
  onAddEvent: (title: string, date: string, startTime: string, endTime: string, color: EventColor) => CalendarEvent;
  onEventClick: (event: CalendarEvent) => void;
  onResizeEvent?: (eventId: string, newEndTime: string) => void;
  onSwitchToDay: (date: Date) => void;
}

function formatHour(hour: number): string {
  if (hour === 0) return '12a';
  if (hour < 12) return `${hour}a`;
  if (hour === 12) return '12p';
  return `${hour - 12}p`;
}

export default function WeekView({
  weekDates,
  selectedDateISO,
  events,
  onDateSelect,
  onAddEvent,
  onEventClick,
  onResizeEvent,
  onSwitchToDay,
}: WeekViewProps) {
  const hours = useMemo(() => Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i), []);
  const todayISO = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [activeSlot, setActiveSlot] = useState<{ date: string; hour: number } | null>(null);

  const handleSave = (title: string, date: string, startTime: string, endTime: string, color: EventColor) => {
    onAddEvent(title, date, startTime, endTime, color);
    setActiveSlot(null);
  };

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar">
      {/* Day headers */}
      <div className="flex border-b border-border sticky top-0 bg-bg z-30">
        <div className="w-12 flex-shrink-0" />
        {weekDates.map((date) => {
          const iso = dateToISO(date);
          const isToday = iso === todayISO;
          const isSelected = iso === selectedDateISO;
          return (
            <div
              key={iso}
              className="flex-1 text-center py-2 border-l border-border/50 cursor-pointer hover:bg-accent-1/5"
              onClick={() => onDateSelect(date)}
              onDoubleClick={() => onSwitchToDay(date)}
            >
              <p className="text-[10px] text-text-light uppercase">
                {date.toLocaleDateString('en-US', { weekday: 'short' })}
              </p>
              <p className={`text-sm font-semibold mt-0.5 w-7 h-7 rounded-full flex items-center justify-center mx-auto ${
                isToday
                  ? 'bg-accent-1 text-white'
                  : isSelected
                  ? 'bg-accent-3/30 text-text'
                  : 'text-text'
              }`}>
                {date.getDate()}
              </p>
            </div>
          );
        })}
      </div>

      {/* Time grid */}
      <div className="flex relative" style={{ height: `${hours.length * HOUR_HEIGHT}px` }}>
        {/* Time labels */}
        <div className="w-12 flex-shrink-0">
          {hours.map((hour) => (
            <div key={hour} className="h-[60px] text-right pr-1 pt-0">
              <span className="text-[9px] text-text-light/60 -mt-2 block">{formatHour(hour)}</span>
            </div>
          ))}
        </div>

        {/* Day columns */}
        {weekDates.map((date) => {
          const iso = dateToISO(date);
          const dayEvents = events.filter((e) => e.date === iso);

          return (
            <div key={iso} className="flex-1 border-l border-border/50 relative">
              {/* Hour rows */}
              {hours.map((hour) => (
                <div
                  key={hour}
                  className="h-[60px] border-b border-border/30 cursor-pointer hover:bg-accent-1/3"
                  onClick={() => setActiveSlot({ date: iso, hour })}
                />
              ))}

              {/* Events */}
              <div className="absolute inset-0 pointer-events-none">
                <div className="relative h-full">
                  {dayEvents.map((event) => (
                    <EventBlock
                      key={event.id}
                      event={event}
                      onClick={onEventClick}
                      onResize={onResizeEvent}
                    />
                  ))}

                  {activeSlot?.date === iso && (
                    <InlineEventInput
                      hour={activeSlot.hour}
                      date={iso}
                      onSave={handleSave}
                      onCancel={() => setActiveSlot(null)}
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
