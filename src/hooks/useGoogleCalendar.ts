'use client';

import { useState, useEffect } from 'react';

export interface GoogleEvent {
  id: string;
  title: string;
  calendarName: string;
  calendarColor: string;
  startTime: string; // "HH:MM"
  endTime: string;   // "HH:MM"
  allDay: boolean;
}

export function useGoogleCalendar(dateISO: string) {
  const [events, setEvents] = useState<GoogleEvent[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!dateISO) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/gcal?date=${dateISO}`)
      .then((res) => {
        if (!res.ok) throw new Error(`API error: ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!cancelled) {
          setEvents(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      });

    return () => { cancelled = true; };
  }, [dateISO]);

  return { googleEvents: events, loading, error };
}
