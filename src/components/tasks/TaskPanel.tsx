'use client';

import { Task, LifeArea } from '@/lib/types';
import TaskInput from './TaskInput';
import TaskList from './TaskList';
import FocusTimer from './FocusTimer';

interface TaskPanelProps {
  selectedDate: Date;
  tasks: Task[];
  onAddTask: (title: string, lifeArea: LifeArea) => void;
  onToggleTask: (id: string) => void;
  onUpdateTask: (id: string, updates: Partial<Pick<Task, 'title' | 'lifeArea'>>) => void;
  onDeleteTask: (id: string) => void;
}

export default function TaskPanel({
  selectedDate,
  tasks,
  onAddTask,
  onToggleTask,
  onUpdateTask,
  onDeleteTask,
}: TaskPanelProps) {
  const dateLabel = selectedDate.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const todoCount = tasks.filter((t) => t.status === 'todo').length;
  const doneCount = tasks.filter((t) => t.status === 'done').length;

  return (
    <div className="w-80 bg-card border-l border-border flex flex-col min-h-screen flex-shrink-0">
      <div className="p-4 border-b border-border">
        <h2 className="text-sm font-bold text-text">{dateLabel}</h2>
        {tasks.length > 0 && (
          <p className="text-[10px] text-text-light mt-0.5">
            {doneCount}/{tasks.length} done
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        <TaskInput onAdd={onAddTask} />
        <TaskList tasks={tasks} onToggle={onToggleTask} onUpdate={onUpdateTask} onDelete={onDeleteTask} />
      </div>

      <div className="p-4 border-t border-border">
        <FocusTimer />
      </div>
    </div>
  );
}
