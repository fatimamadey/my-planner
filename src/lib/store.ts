import { PlannerData } from './types';

const STORAGE_KEY = 'my-planner-data';

function getDefaultData(): PlannerData {
  return { tasks: [], events: [], reflections: [] };
}

export function loadData(): PlannerData {
  if (typeof window === 'undefined') return getDefaultData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultData();
    const parsed = JSON.parse(raw);
    return {
      tasks: parsed.tasks ?? [],
      events: parsed.events ?? [],
      reflections: parsed.reflections ?? [],
    };
  } catch {
    return getDefaultData();
  }
}

export function saveData(data: PlannerData): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportData(): string {
  return JSON.stringify(loadData(), null, 2);
}

export function importData(json: string): PlannerData {
  const parsed = JSON.parse(json);
  const data: PlannerData = {
    tasks: parsed.tasks ?? [],
    events: parsed.events ?? [],
    reflections: parsed.reflections ?? [],
  };
  saveData(data);
  return data;
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function dateToISO(d: Date): string {
  return d.toISOString().split('T')[0];
}
