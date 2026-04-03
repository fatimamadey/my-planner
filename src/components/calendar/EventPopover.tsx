'use client';

import { useState, useEffect, useRef } from 'react';
import { CalendarEvent, EventColor, EVENT_COLOR_MAP } from '@/lib/types';

interface EventPopoverProps {
  event: CalendarEvent;
  onUpdate: (id: string, updates: Partial<Omit<CalendarEvent, 'id'>>) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export default function EventPopover({ event, onUpdate, onDelete, onClose }: EventPopoverProps) {
  const [title, setTitle] = useState(event.title);
  const [startTime, setStartTime] = useState(event.startTime);
  const [endTime, setEndTime] = useState(event.endTime);
  const [color, setColor] = useState<EventColor>(event.color);
  const [isFocus, setIsFocus] = useState(event.isFocus ?? false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        handleSave();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  });

  const handleSave = () => {
    if (!title.trim()) {
      onClose();
      return;
    }
    const updates: Partial<Omit<CalendarEvent, 'id'>> = {};
    if (title !== event.title) updates.title = title.trim();
    if (startTime !== event.startTime) updates.startTime = startTime;
    if (endTime !== event.endTime) updates.endTime = endTime;
    if (color !== event.color) updates.color = color;
    if (isFocus !== (event.isFocus ?? false)) updates.isFocus = isFocus;
    if (Object.keys(updates).length > 0) {
      onUpdate(event.id, updates);
    }
    onClose();
  };

  const handleDelete = () => {
    onDelete(event.id);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text/10">
      <div
        ref={popoverRef}
        className="bg-bg border border-border rounded-2xl shadow-xl w-80 p-4 space-y-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
          className="w-full bg-card border border-border rounded-lg px-3 py-2 text-sm text-text placeholder:text-text-light/50 focus:border-accent-1 transition-colors"
          onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
        />

        <div className="flex gap-2">
          <div className="flex-1">
            <label className="text-[10px] text-text-light mb-1 block">Start</label>
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full bg-card border border-border rounded-lg px-2 py-1.5 text-xs text-text"
            />
          </div>
          <div className="flex-1">
            <label className="text-[10px] text-text-light mb-1 block">End</label>
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full bg-card border border-border rounded-lg px-2 py-1.5 text-xs text-text"
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] text-text-light mb-1.5 block">Color</label>
          <div className="flex gap-2">
            {(Object.keys(EVENT_COLOR_MAP) as EventColor[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-full transition-transform ${
                  color === c ? 'scale-125 ring-2 ring-offset-2 ring-offset-bg' : 'hover:scale-110'
                }`}
                style={{
                  backgroundColor: EVENT_COLOR_MAP[c],
                  ...(color === c ? { ringColor: EVENT_COLOR_MAP[c] } : {}),
                }}
              />
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={isFocus}
            onChange={(e) => setIsFocus(e.target.checked)}
            className="w-4 h-4 rounded accent-accent-1"
          />
          <span className="text-xs text-text">🎯 Deep focus block</span>
        </label>

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <button
            onClick={handleDelete}
            className="text-xs text-danger hover:text-danger/80 transition-colors"
          >
            Delete event
          </button>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="text-xs text-text-light hover:text-text transition-colors px-3 py-1.5"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="text-xs bg-accent-1 text-white px-3 py-1.5 rounded-lg hover:bg-accent-2 transition-colors font-medium"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
