'use client';

import { useMemo, useState, useEffect } from 'react';
import { CalendarEvent, EventColor } from '@/lib/types';
import TimeSlot from './TimeSlot';
import EventBlock from './EventBlock';
import InlineEventInput from './InlineEventInput';

const START_HOUR = 6;
const END_HOUR = 23;
const HOUR_HEIGHT = 60;

interface DayViewProps {
  date: string;
  events: CalendarEvent[];
  onAddEvent: (title: string, date: string, startTime: string, endTime: string, color: EventColor) => void;
  onEventClick: (event: CalendarEvent) => void;
  onResizeEvent?: (eventId: string, newEndTime: string) => void;
}

// Compute overlap columns for events
function computeColumns(events: CalendarEvent[]): Map<string, { index: number; total: number }> {
  const result = new Map<string, { index: number; total: number }>();
  if (events.length === 0) return result;

  const sorted = [...events].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const groups: CalendarEvent[][] = [];

  for (const event of sorted) {
    let placed = false;
    for (const group of groups) {
      const overlaps = group.some((e) => e.startTime < event.endTime && event.startTime < e.endTime);
      if (overlaps) {
        group.push(event);
        placed = true;
        break;
      }
    }
    if (!placed) {
      groups.push([event]);
    }
  }

  // Flatten overlapping groups and compute column assignments
  // Actually, we need to merge overlapping groups transitively
  const merged: CalendarEvent[][] = [];
  for (const event of sorted) {
    let found = false;
    for (const group of merged) {
      if (group.some((e) => e.startTime < event.endTime && event.startTime < e.endTime)) {
        group.push(event);
        found = true;
        break;
      }
    }
    if (!found) {
      merged.push([event]);
    }
  }

  for (const group of merged) {
    const columns: CalendarEvent[][] = [];
    for (const event of group) {
      let placed = false;
      for (let col = 0; col < columns.length; col++) {
        const last = columns[col][columns[col].length - 1];
        if (last.endTime <= event.startTime) {
          columns[col].push(event);
          result.set(event.id, { index: col, total: 0 });
          placed = true;
          break;
        }
      }
      if (!placed) {
        result.set(event.id, { index: columns.length, total: 0 });
        columns.push([event]);
      }
    }
    // Set total for all events in group
    for (const event of group) {
      const entry = result.get(event.id);
      if (entry) entry.total = columns.length;
    }
  }

  return result;
}

export default function DayView({ date, events, onAddEvent, onEventClick, onResizeEvent }: DayViewProps) {
  const hours = useMemo(() => Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i), []);

  const [activeSlot, setActiveSlot] = useState<number | null>(null);
  const [currentHour, setCurrentHour] = useState(new Date().getHours());

  useEffect(() => {
    const interval = setInterval(() => setCurrentHour(new Date().getHours()), 60000);
    return () => clearInterval(interval);
  }, []);

  const columns = useMemo(() => computeColumns(events), [events]);

  // Current time indicator position
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const nowTop = ((now.getHours() - START_HOUR) * 60 + now.getMinutes()) / 60 * HOUR_HEIGHT;
  const showNowLine = now.getHours() >= START_HOUR && now.getHours() <= END_HOUR;
  const isToday = date === now.toISOString().split('T')[0];

  const handleSlotClick = (hour: number) => {
    setActiveSlot(hour);
  };

  const handleEventSave = (title: string, eventDate: string, startTime: string, endTime: string, color: EventColor) => {
    onAddEvent(title, eventDate, startTime, endTime, color);
    setActiveSlot(null);
  };

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar relative">
      <div className="relative" style={{ height: `${(END_HOUR - START_HOUR + 1) * HOUR_HEIGHT}px` }}>
        {/* Time slots */}
        {hours.map((hour) => (
          <TimeSlot
            key={hour}
            hour={hour}
            isCurrentHour={isToday && hour === currentHour}
            onClick={() => handleSlotClick(hour)}
          />
        ))}

        {/* Event blocks — container is pointer-events-none so clicks pass through to TimeSlots */}
        <div className="absolute inset-0 left-16 pointer-events-none">
          <div className="relative h-full">
            {events.map((event) => {
              const col = columns.get(event.id) ?? { index: 0, total: 1 };
              return (
                <EventBlock
                  key={event.id}
                  event={event}
                  onClick={onEventClick}
                  onResize={onResizeEvent}
                  columnIndex={col.index}
                  totalColumns={col.total}
                />
              );
            })}

            {/* Inline event input */}
            {activeSlot !== null && (
              <InlineEventInput
                hour={activeSlot}
                date={date}
                onSave={handleEventSave}
                onCancel={() => setActiveSlot(null)}
              />
            )}
          </div>
        </div>

        {/* Current time line */}
        {isToday && showNowLine && (
          <div
            className="absolute left-14 right-0 z-20 pointer-events-none"
            style={{ top: `${nowTop}px` }}
          >
            <div className="relative">
              <div className="h-[2px] bg-danger" />
              <div className="absolute -left-1 -top-[3px] w-2 h-2 rounded-full bg-danger" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
