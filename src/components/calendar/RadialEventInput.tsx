'use client';

import { useState, useRef, useEffect } from 'react';
import { EventColor, EVENT_COLOR_MAP } from '@/lib/types';
import { toTimeString } from '@/lib/radialMath';

interface RadialEventInputProps {
  hour: number;
  minute: number;
  date: string;
  onSave: (title: string, date: string, startTime: string, endTime: string, color: EventColor) => void;
  onCancel: () => void;
}

export default function RadialEventInput({ hour, minute, date, onSave, onCancel }: RadialEventInputProps) {
  const [title, setTitle] = useState('');
  const [color, setColor] = useState<EventColor>('brown');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const startTime = toTimeString(hour, minute);
  const endHour = hour + 1;
  const endTime = toTimeString(Math.min(endHour, 23), minute);

  const displayStart = `${hour > 12 ? hour - 12 : hour || 12}:${minute.toString().padStart(2, '0')} ${hour >= 12 ? 'PM' : 'AM'}`;

  const handleSubmit = () => {
    if (!title.trim()) {
      onCancel();
      return;
    }
    onSave(title.trim(), date, startTime, endTime, color);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
    if (e.key === 'Escape') onCancel();
  };

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
      <div
        className="bg-bg border border-border rounded-2xl shadow-xl p-4 w-72 space-y-3 pointer-events-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs text-text-light">New event at {displayStart}</p>
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Event name..."
          className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-text placeholder:text-text-light/50 focus:border-accent-1 transition-colors"
        />
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {(Object.keys(EVENT_COLOR_MAP) as EventColor[]).map((c) => (
              <button
                key={c}
                type="button"
                onMouseDown={(e) => { e.preventDefault(); setColor(c); }}
                className={`w-6 h-6 rounded-full transition-transform ${
                  color === c ? 'scale-125 ring-2 ring-offset-2 ring-offset-bg' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: EVENT_COLOR_MAP[c] }}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={onCancel}
              className="text-xs text-text-light hover:text-text px-2 py-1"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="text-xs bg-accent-1 text-white px-3 py-1.5 rounded-lg hover:bg-accent-2 transition-colors font-medium"
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
