'use client';

import { useState, useMemo, useCallback } from 'react';
import { ViewMode } from '@/lib/types';
import { dateToISO } from '@/lib/store';

export function useCalendar() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('day');

  const selectedDateISO = useMemo(() => dateToISO(selectedDate), [selectedDate]);

  const navigateBack = useCallback(() => {
    setSelectedDate((prev) => {
      const d = new Date(prev);
      switch (viewMode) {
        case 'day': d.setDate(d.getDate() - 1); break;
        case 'week': d.setDate(d.getDate() - 7); break;
        case 'month': d.setMonth(d.getMonth() - 1); break;
        case 'year': d.setFullYear(d.getFullYear() - 1); break;
      }
      return d;
    });
  }, [viewMode]);

  const navigateForward = useCallback(() => {
    setSelectedDate((prev) => {
      const d = new Date(prev);
      switch (viewMode) {
        case 'day': d.setDate(d.getDate() + 1); break;
        case 'week': d.setDate(d.getDate() + 7); break;
        case 'month': d.setMonth(d.getMonth() + 1); break;
        case 'year': d.setFullYear(d.getFullYear() + 1); break;
      }
      return d;
    });
  }, [viewMode]);

  const goToToday = useCallback(() => {
    setSelectedDate(new Date());
  }, []);

  // Week dates: array of 7 dates for the week containing selectedDate (Mon-Sun)
  const weekDates = useMemo(() => {
    const d = new Date(selectedDate);
    const day = d.getDay();
    const mondayOffset = day === 0 ? -6 : 1 - day;
    const monday = new Date(d);
    monday.setDate(d.getDate() + mondayOffset);

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      return date;
    });
  }, [selectedDate]);

  // Month grid: 6x7 grid of dates (includes trailing/leading days)
  const monthGrid = useMemo(() => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const dayOfWeek = firstDay.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const gridStart = new Date(year, month, 1 + mondayOffset);

    const rows: Date[][] = [];
    for (let row = 0; row < 6; row++) {
      const week: Date[] = [];
      for (let col = 0; col < 7; col++) {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + row * 7 + col);
        week.push(date);
      }
      rows.push(week);
    }
    return rows;
  }, [selectedDate]);

  // Year months: array of 12 month start dates
  const yearMonths = useMemo(() => {
    const year = selectedDate.getFullYear();
    return Array.from({ length: 12 }, (_, i) => new Date(year, i, 1));
  }, [selectedDate]);

  // Header label based on view mode
  const headerLabel = useMemo(() => {
    switch (viewMode) {
      case 'day':
        return selectedDate.toLocaleDateString('en-US', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        });
      case 'week': {
        const start = weekDates[0];
        const end = weekDates[6];
        const startStr = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        const endStr = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        return `${startStr} - ${endStr}`;
      }
      case 'month':
        return selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      case 'year':
        return selectedDate.getFullYear().toString();
    }
  }, [viewMode, selectedDate, weekDates]);

  return {
    selectedDate,
    selectedDateISO,
    viewMode,
    setSelectedDate,
    setViewMode,
    navigateBack,
    navigateForward,
    goToToday,
    weekDates,
    monthGrid,
    yearMonths,
    headerLabel,
  };
}
