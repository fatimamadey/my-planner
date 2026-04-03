'use client';

import { useState, useEffect, useCallback } from 'react';
import { DailyReflection } from '@/lib/types';
import { loadData, saveData, todayISO } from '@/lib/store';

export function useReflections() {
  const [reflections, setReflections] = useState<DailyReflection[]>([]);

  useEffect(() => {
    setReflections(loadData().reflections);
  }, []);

  const persist = useCallback((updated: DailyReflection[]) => {
    setReflections(updated);
    const data = loadData();
    data.reflections = updated;
    saveData(data);
  }, []);

  const getReflection = useCallback(
    (date: string) => reflections.find((r) => r.date === date),
    [reflections]
  );

  const saveIntention = useCallback((date: string, intention: string) => {
    const existing = reflections.findIndex((r) => r.date === date);
    if (existing >= 0) {
      const updated = [...reflections];
      updated[existing] = { ...updated[existing], intention };
      persist(updated);
    } else {
      persist([...reflections, { date, intention }]);
    }
  }, [reflections, persist]);

  const saveReflectionText = useCallback((date: string, reflection: string) => {
    const existing = reflections.findIndex((r) => r.date === date);
    if (existing >= 0) {
      const updated = [...reflections];
      updated[existing] = { ...updated[existing], reflection };
      persist(updated);
    } else {
      persist([...reflections, { date, reflection }]);
    }
  }, [reflections, persist]);

  const dismissIntention = useCallback((date: string) => {
    const existing = reflections.findIndex((r) => r.date === date);
    if (existing >= 0) {
      const updated = [...reflections];
      updated[existing] = { ...updated[existing], intentionDismissed: true };
      persist(updated);
    } else {
      persist([...reflections, { date, intentionDismissed: true }]);
    }
  }, [reflections, persist]);

  const dismissReflection = useCallback((date: string) => {
    const existing = reflections.findIndex((r) => r.date === date);
    if (existing >= 0) {
      const updated = [...reflections];
      updated[existing] = { ...updated[existing], reflectionDismissed: true };
      persist(updated);
    } else {
      persist([...reflections, { date, reflectionDismissed: true }]);
    }
  }, [reflections, persist]);

  const shouldShowIntention = useCallback((date: string): boolean => {
    if (date !== todayISO()) return false;
    const r = getReflection(date);
    return !r?.intention && !r?.intentionDismissed;
  }, [getReflection]);

  const shouldShowReflection = useCallback((date: string): boolean => {
    if (date !== todayISO()) return false;
    const now = new Date();
    if (now.getHours() < 18) return false;
    const r = getReflection(date);
    return !r?.reflection && !r?.reflectionDismissed;
  }, [getReflection]);

  return {
    reflections,
    getReflection,
    saveIntention,
    saveReflection: saveReflectionText,
    dismissIntention,
    dismissReflection,
    shouldShowIntention,
    shouldShowReflection,
  };
}
