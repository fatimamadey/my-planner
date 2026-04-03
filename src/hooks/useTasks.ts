'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Task, LifeArea } from '@/lib/types';
import { loadData, saveData, generateId, todayISO } from '@/lib/store';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    setTasks(loadData().tasks);
  }, []);

  const persist = useCallback((updated: Task[]) => {
    setTasks(updated);
    const data = loadData();
    data.tasks = updated;
    saveData(data);
  }, []);

  const addTask = useCallback((title: string, lifeArea: LifeArea, date?: string) => {
    const task: Task = {
      id: generateId(),
      title,
      lifeArea,
      status: 'todo',
      createdDate: todayISO(),
      dailyDate: date ?? todayISO(),
    };
    persist([...tasks, task]);
  }, [tasks, persist]);

  const toggleTask = useCallback((id: string) => {
    persist(
      tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              status: t.status === 'done' ? 'todo' as const : 'done' as const,
              completedDate: t.status === 'done' ? undefined : todayISO(),
            }
          : t
      )
    );
  }, [tasks, persist]);

  const updateTask = useCallback((id: string, updates: Partial<Pick<Task, 'title' | 'lifeArea'>>) => {
    persist(tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  }, [tasks, persist]);

  const deleteTask = useCallback((id: string) => {
    persist(tasks.filter((t) => t.id !== id));
  }, [tasks, persist]);

  const getTasksForDate = useCallback((date: string) => {
    return tasks.filter((t) => t.dailyDate === date);
  }, [tasks]);

  return { tasks, addTask, toggleTask, updateTask, deleteTask, getTasksForDate };
}
