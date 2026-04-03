'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface ReflectionOverlayProps {
  intention?: string;
  tasksDone: number;
  tasksTotal: number;
  onSave: (reflection: string) => void;
  onDismiss: () => void;
}

export default function ReflectionOverlay({ intention, tasksDone, tasksTotal, onSave, onDismiss }: ReflectionOverlayProps) {
  const [text, setText] = useState('');

  const handleSave = () => {
    if (text.trim()) onSave(text.trim());
    else onDismiss();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-text/15 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="bg-bg border border-border rounded-3xl shadow-2xl w-96 p-8 text-center"
      >
        <p className="text-3xl mb-2">🌙</p>
        <h2 className="text-lg font-bold text-text mb-1">How did today go?</h2>

        {intention && (
          <div className="bg-card border border-border rounded-xl px-4 py-2 mb-3 text-left">
            <p className="text-[10px] text-text-light uppercase mb-1">Your intention</p>
            <p className="text-sm text-text italic">&ldquo;{intention}&rdquo;</p>
          </div>
        )}

        {tasksTotal > 0 && (
          <p className="text-xs text-text-light mb-4">
            You completed {tasksDone} of {tasksTotal} tasks today
          </p>
        )}

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Reflecting on today..."
          autoFocus
          rows={3}
          className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-text placeholder:text-text-light/50 resize-none focus:border-accent-1 transition-colors"
        />

        <div className="flex gap-3 mt-5 justify-center">
          <button
            onClick={onDismiss}
            className="text-xs text-text-light hover:text-text px-4 py-2 transition-colors"
          >
            Skip
          </button>
          <button
            onClick={handleSave}
            className="bg-accent-1 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-accent-2 transition-colors"
          >
            Save reflection
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
