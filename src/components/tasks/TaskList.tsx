'use client';

import { useState } from 'react';
import { Task, LifeArea, LIFE_AREA_CONFIG } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Pick<Task, 'title' | 'lifeArea'>>) => void;
  onDelete: (id: string) => void;
  onSchedule?: (task: Task) => void;
}

export default function TaskList({ tasks, onToggle, onUpdate, onDelete, onSchedule }: TaskListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editArea, setEditArea] = useState<LifeArea>('personal');

  const startEditing = (task: Task) => {
    setEditingId(task.id);
    setEditTitle(task.title);
    setEditArea(task.lifeArea);
  };

  const saveEdit = () => {
    if (editingId && editTitle.trim()) {
      onUpdate(editingId, { title: editTitle.trim(), lifeArea: editArea });
    }
    setEditingId(null);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') saveEdit();
    if (e.key === 'Escape') setEditingId(null);
  };

  if (tasks.length === 0) {
    return (
      <div className="text-center py-6 text-text-light/60 text-xs">
        No tasks for this day
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <AnimatePresence>
        {tasks.map((task) => {
          const config = LIFE_AREA_CONFIG[task.lifeArea];
          const isEditing = editingId === task.id;

          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -16 }}
              className={`flex items-center gap-2 px-2 py-1.5 rounded-lg group hover:bg-bg transition-colors ${
                task.status === 'done' ? 'opacity-50' : ''
              }`}
            >
              <button
                onClick={() => onToggle(task.id)}
                className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                  task.status === 'done'
                    ? 'bg-success border-success text-white'
                    : 'border-border hover:border-accent-1'
                }`}
              >
                {task.status === 'done' && (
                  <svg width="8" height="8" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5L4 7L8 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>

              {isEditing ? (
                <div className="flex-1 flex flex-col gap-1">
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={handleEditKeyDown}
                    onBlur={saveEdit}
                    autoFocus
                    className="bg-bg border border-accent-1 rounded px-1.5 py-0.5 text-xs text-text w-full"
                  />
                  <div className="flex gap-1">
                    {Object.entries(LIFE_AREA_CONFIG).map(([key, c]) => (
                      <button
                        key={key}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          setEditArea(key as LifeArea);
                        }}
                        className={`w-3.5 h-3.5 rounded-full transition-transform ${
                          editArea === key ? 'scale-125 ring-1 ring-offset-1 ring-text-light/30' : ''
                        }`}
                        style={{ backgroundColor: c.color }}
                        title={c.label}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <span
                  className={`flex-1 text-xs cursor-pointer ${
                    task.status === 'done' ? 'line-through text-text-light' : 'text-text'
                  }`}
                  onDoubleClick={() => startEditing(task)}
                  title="Double-click to edit"
                >
                  {task.title}
                </span>
              )}

              {!isEditing && (
                <>
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: config.color }}
                    title={config.label}
                  />
                  {onSchedule && task.status === 'todo' && (
                    <button
                      onClick={() => onSchedule(task)}
                      className="text-text-light/0 group-hover:text-text-light hover:text-accent-3 transition-all text-[10px] leading-none"
                      title="Schedule on clock"
                    >
                      📌
                    </button>
                  )}
                  <button
                    onClick={() => startEditing(task)}
                    className="text-text-light/0 group-hover:text-text-light hover:text-accent-1 transition-all text-[10px] leading-none"
                    title="Edit"
                  >
                    &#9998;
                  </button>
                  <button
                    onClick={() => onDelete(task.id)}
                    className="text-text-light/0 group-hover:text-text-light hover:text-danger transition-all text-xs leading-none"
                  >
                    &times;
                  </button>
                </>
              )}
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
