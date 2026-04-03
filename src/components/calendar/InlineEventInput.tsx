'use client';

import { useState, useRef, useEffect } from 'react';
import { EventColor, EVENT_COLOR_MAP } from '@/lib/types';

const START_HOUR = 6;
const HOUR_HEIGHT = 60;

interface InlineEventInputProps {
  hour: number;
  date: string;
  onSave: (title: string, date: string, startTime: string, endTime: string, color: EventColor) => void;
  onCancel: () => void;
}

function padTime(h: number): string {
  return `${h.toString().padStart(2, '0')}:00`;
}

export default function InlineEventInput({ hour, date, onSave, onCancel }: InlineEventInputProps) {
  const [title, setTitle] = useState('');
  const [color, setColor] = useState<EventColor>('brown');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const top = (hour - START_HOUR) * HOUR_HEIGHT;
  const eventColor = EVENT_COLOR_MAP[color];

  const handleSubmit = () => {
    if (!title.trim()) {
      onCancel();
      return;
    }
    onSave(title.trim(), date, padTime(hour), padTime(hour + 1), color);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
    if (e.key === 'Escape') onCancel();
  };

  return (
    <div
      className="absolute left-0 right-0 z-20 px-1 pointer-events-auto"
      style={{ top: `${top}px`, height: `${HOUR_HEIGHT}px` }}
    >
      <div
        className="h-full rounded-lg px-2 py-1 flex flex-col gap-1 shadow-lg"
        style={{
          backgroundColor: eventColor + '25',
          borderLeft: `3px solid ${eventColor}`,
        }}
      >
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSubmit}
          placeholder="Event name..."
          className="bg-transparent text-xs text-text placeholder:text-text-light/50 border-none outline-none w-full"
        />
        <div className="flex gap-1">
          {(Object.keys(EVENT_COLOR_MAP) as EventColor[]).map((c) => (
            <button
              key={c}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                setColor(c);
              }}
              className={`w-4 h-4 rounded-full transition-transform ${
                color === c ? 'scale-125 ring-1 ring-offset-1 ring-text-light/30' : ''
              }`}
              style={{ backgroundColor: EVENT_COLOR_MAP[c] }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
