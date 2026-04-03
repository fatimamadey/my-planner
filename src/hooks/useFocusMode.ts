'use client';

import { useState, useEffect } from 'react';
import { CalendarEvent } from '@/lib/types';
import { todayISO } from '@/lib/store';

export function useFocusMode(events: CalendarEvent[], dateISO: string) {
  const [isFocusActive, setIsFocusActive] = useState(false);
  const [activeEvent, setActiveEvent] = useState<CalendarEvent | null>(null);

  useEffect(() => {
    const check = () => {
      const today = todayISO();
      if (dateISO !== today) {
        setIsFocusActive(false);
        setActiveEvent(null);
        return;
      }

      const now = new Date();
      const nowTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

      const active = events.find(
        (e) => e.isFocus && e.date === dateISO && e.startTime <= nowTime && e.endTime > nowTime
      );

      setIsFocusActive(!!active);
      setActiveEvent(active ?? null);
    };

    check();
    const interval = setInterval(check, 30000);
    return () => clearInterval(interval);
  }, [events, dateISO]);

  return { isFocusActive, activeEvent };
}
