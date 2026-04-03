'use client';

import { useState, useEffect, useCallback } from 'react';
import { CalendarEvent, EventColor } from '@/lib/types';
import { loadData, saveData, generateId } from '@/lib/store';

export function useEvents() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    setEvents(loadData().events);
  }, []);

  const persist = useCallback((updated: CalendarEvent[]) => {
    setEvents(updated);
    const data = loadData();
    data.events = updated;
    saveData(data);
  }, []);

  const addEvent = useCallback((title: string, date: string, startTime: string, endTime: string, color: EventColor = 'brown') => {
    const event: CalendarEvent = {
      id: generateId(),
      title,
      date,
      startTime,
      endTime,
      color,
    };
    persist([...events, event]);
    return event;
  }, [events, persist]);

  const updateEvent = useCallback((id: string, updates: Partial<Omit<CalendarEvent, 'id'>>) => {
    persist(events.map((e) => (e.id === id ? { ...e, ...updates } : e)));
  }, [events, persist]);

  const deleteEvent = useCallback((id: string) => {
    persist(events.filter((e) => e.id !== id));
  }, [events, persist]);

  const getEventsForDate = useCallback((date: string) => {
    return events.filter((e) => e.date === date).sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [events]);

  return { events, addEvent, updateEvent, deleteEvent, getEventsForDate };
}
