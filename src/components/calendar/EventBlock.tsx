'use client';

import { useCallback, useRef } from 'react';
import { CalendarEvent, EVENT_COLOR_MAP } from '@/lib/types';

const START_HOUR = 6;
const HOUR_HEIGHT = 60;

interface EventBlockProps {
  event: CalendarEvent;
  onClick: (event: CalendarEvent) => void;
  onResize?: (eventId: string, newEndTime: string) => void;
  columnIndex?: number;
  totalColumns?: number;
}

function parseTime(time: string): { hour: number; minute: number } {
  const [h, m] = time.split(':').map(Number);
  return { hour: h, minute: m };
}

function formatTimeShort(time: string): string {
  const { hour, minute } = parseTime(time);
  const ampm = hour >= 12 ? 'p' : 'a';
  const h = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return minute > 0 ? `${h}:${minute.toString().padStart(2, '0')}${ampm}` : `${h}${ampm}`;
}

function minutesToTime(totalMinutes: number): string {
  const clamped = Math.max(START_HOUR * 60, Math.min(23 * 60 + 45, totalMinutes));
  const h = Math.floor(clamped / 60);
  const m = Math.round(clamped % 60 / 15) * 15; // snap to 15 min
  return `${h.toString().padStart(2, '0')}:${(m % 60).toString().padStart(2, '0')}`;
}

export default function EventBlock({ event, onClick, onResize, columnIndex = 0, totalColumns = 1 }: EventBlockProps) {
  const start = parseTime(event.startTime);
  const end = parseTime(event.endTime);
  const color = EVENT_COLOR_MAP[event.color];

  const top = (start.hour - START_HOUR) * HOUR_HEIGHT + (start.minute / 60) * HOUR_HEIGHT;
  const durationMinutes = (end.hour * 60 + end.minute) - (start.hour * 60 + start.minute);
  const height = Math.max((durationMinutes / 60) * HOUR_HEIGHT, 24);

  const width = `calc(${100 / totalColumns}% - 4px)`;
  const left = `calc(${(columnIndex / totalColumns) * 100}% + 2px)`;

  const dragRef = useRef<{ startY: number; startEndMinutes: number } | null>(null);

  const handleResizeStart = useCallback((e: React.PointerEvent) => {
    if (!onResize) return;
    e.stopPropagation();
    e.preventDefault();
    const endMinutes = end.hour * 60 + end.minute;
    dragRef.current = { startY: e.clientY, startEndMinutes: endMinutes };

    const el = e.currentTarget as HTMLElement;
    el.setPointerCapture(e.pointerId);

    const handleMove = (me: PointerEvent) => {
      if (!dragRef.current) return;
      const deltaY = me.clientY - dragRef.current.startY;
      const deltaMinutes = (deltaY / HOUR_HEIGHT) * 60;
      const newEndMinutes = dragRef.current.startEndMinutes + deltaMinutes;
      const startMinutes = start.hour * 60 + start.minute;
      // Minimum 15 min event
      const clamped = Math.max(startMinutes + 15, newEndMinutes);
      const newEndTime = minutesToTime(clamped);

      // Live preview via CSS — update height
      const block = el.parentElement;
      if (block) {
        const newDuration = clamped - startMinutes;
        block.style.height = `${Math.max((newDuration / 60) * HOUR_HEIGHT, 24)}px`;
      }
    };

    const handleUp = (ue: PointerEvent) => {
      if (!dragRef.current) return;
      const deltaY = ue.clientY - dragRef.current.startY;
      const deltaMinutes = (deltaY / HOUR_HEIGHT) * 60;
      const newEndMinutes = dragRef.current.startEndMinutes + deltaMinutes;
      const startMinutes = start.hour * 60 + start.minute;
      const clamped = Math.max(startMinutes + 15, newEndMinutes);
      const newEndTime = minutesToTime(clamped);
      dragRef.current = null;

      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerup', handleUp);
      onResize(event.id, newEndTime);
    };

    el.addEventListener('pointermove', handleMove);
    el.addEventListener('pointerup', handleUp);
  }, [onResize, event.id, start, end]);

  return (
    <div
      className="absolute rounded-lg px-2 py-1 cursor-pointer overflow-hidden transition-shadow hover:shadow-md z-10 pointer-events-auto group"
      style={{
        top: `${top}px`,
        height: `${height}px`,
        width,
        left,
        backgroundColor: color + '20',
        borderLeft: `3px solid ${color}`,
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick(event);
      }}
    >
      <p className="text-[11px] font-medium truncate" style={{ color }}>
        {event.title}
      </p>
      {height > 30 && (
        <p className="text-[9px] opacity-70" style={{ color }}>
          {formatTimeShort(event.startTime)} - {formatTimeShort(event.endTime)}
        </p>
      )}

      {/* Resize handle */}
      {onResize && (
        <div
          className="absolute bottom-0 left-0 right-0 h-2 cursor-s-resize opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ backgroundColor: color + '40' }}
          onPointerDown={handleResizeStart}
          onClick={(e) => e.stopPropagation()}
        />
      )}
    </div>
  );
}
