export type LifeArea = 'work' | 'health' | 'creative' | 'personal';

export interface Task {
  id: string;
  title: string;
  lifeArea: LifeArea;
  status: 'todo' | 'done';
  createdDate: string;
  completedDate?: string;
  dailyDate: string;
}

export type EventColor = 'brown' | 'green' | 'gold' | 'dark';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;       // "YYYY-MM-DD"
  startTime: string;  // "HH:MM" 24h
  endTime: string;    // "HH:MM" 24h
  color: EventColor;
  isFocus?: boolean;
}

export interface DailyReflection {
  date: string;
  intention?: string;
  intentionDismissed?: boolean;
  reflection?: string;
  reflectionDismissed?: boolean;
}

export interface PlannerData {
  tasks: Task[];
  events: CalendarEvent[];
  reflections: DailyReflection[];
}

export const LIFE_AREA_CONFIG: Record<LifeArea, { label: string; color: string; emoji: string }> = {
  work: { label: 'Work', color: '#A0755A', emoji: '💼' },
  health: { label: 'Health', color: '#7B9971', emoji: '🌿' },
  creative: { label: 'Creative', color: '#D4A96A', emoji: '🎨' },
  personal: { label: 'Personal', color: '#6B4C3B', emoji: '☕' },
};

export const EVENT_COLOR_MAP: Record<EventColor, string> = {
  brown: '#A0755A',
  green: '#7B9971',
  gold: '#D4A96A',
  dark: '#6B4C3B',
};

export type ViewMode = 'day' | 'week' | 'month' | 'year';
