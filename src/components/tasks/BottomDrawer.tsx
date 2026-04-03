'use client';

import { useState, useCallback } from 'react';
import { Task, LifeArea } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';
import TaskInput from './TaskInput';
import TaskList from './TaskList';
import FocusTimer from './FocusTimer';

type DrawerState = 'collapsed' | 'peek' | 'full';

const HEIGHTS: Record<DrawerState, number> = {
  collapsed: 48,
  peek: 260,
  full: 500,
};

interface BottomDrawerProps {
  selectedDate: Date;
  tasks: Task[];
  onAddTask: (title: string, lifeArea: LifeArea) => void;
  onToggleTask: (id: string) => void;
  onUpdateTask: (id: string, updates: Partial<Pick<Task, 'title' | 'lifeArea'>>) => void;
  onDeleteTask: (id: string) => void;
  schedulingTask: Task | null;
  onScheduleTask: (task: Task) => void;
  onCancelSchedule: () => void;
}

export default function BottomDrawer({
  selectedDate,
  tasks,
  onAddTask,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
  schedulingTask,
  onScheduleTask,
  onCancelSchedule,
}: BottomDrawerProps) {
  const [drawerState, setDrawerState] = useState<DrawerState>('peek');

  const dateLabel = selectedDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const todoCount = tasks.filter((t) => t.status === 'todo').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  const cycleState = useCallback(() => {
    setDrawerState((prev) => {
      if (prev === 'collapsed') return 'peek';
      if (prev === 'peek') return 'full';
      return 'collapsed';
    });
  }, []);

  const height = HEIGHTS[drawerState];

  return (
    <motion.div
      className="absolute bottom-0 left-0 right-0 bg-card border-t border-border rounded-t-2xl shadow-lg z-20 flex flex-col"
      animate={{ height }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      {/* Drag handle + header */}
      <button
        onClick={cycleState}
        className="w-full flex items-center justify-between px-5 py-3 cursor-pointer flex-shrink-0"
      >
        <div className="flex items-center gap-3">
          {/* Drag handle pill */}
          <div className="w-8 h-1 bg-border rounded-full mx-auto" />
          <span className="text-xs font-semibold text-text">{dateLabel}</span>
          {tasks.length > 0 && (
            <span className="text-[10px] text-text-light">
              {doneCount}/{tasks.length} done
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {todoCount > 0 && (
            <span className="text-[10px] bg-accent-1/15 text-accent-1 px-2 py-0.5 rounded-full">
              {todoCount} to do
            </span>
          )}
          <span className="text-text-light text-xs">
            {drawerState === 'collapsed' ? '▲' : drawerState === 'peek' ? '▲' : '▼'}
          </span>
        </div>
      </button>

      {/* Scheduling banner */}
      <AnimatePresence>
        {schedulingTask && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-5 pb-2"
          >
            <div className="bg-accent-3/15 border border-accent-3/30 rounded-lg px-3 py-2 flex items-center justify-between">
              <p className="text-xs text-text">
                📌 Click the clock to schedule <strong>{schedulingTask.title}</strong>
              </p>
              <button
                onClick={onCancelSchedule}
                className="text-xs text-text-light hover:text-text ml-2"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      {drawerState !== 'collapsed' && (
        <div className="flex-1 overflow-hidden flex">
          {/* Tasks section */}
          <div className="flex-1 px-5 pb-3 overflow-y-auto custom-scrollbar flex flex-col gap-3">
            <TaskInput onAdd={onAddTask} />
            <TaskList
              tasks={tasks}
              onToggle={onToggleTask}
              onUpdate={onUpdateTask}
              onDelete={onDeleteTask}
              onSchedule={onScheduleTask}
            />
          </div>

          {/* Timer section - only in full mode */}
          {drawerState === 'full' && (
            <div className="w-56 border-l border-border px-4 pb-3 flex-shrink-0 flex items-center">
              <FocusTimer />
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}
