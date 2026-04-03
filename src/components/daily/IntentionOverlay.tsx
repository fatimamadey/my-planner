'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface IntentionOverlayProps {
  onSave: (intention: string) => void;
  onDismiss: () => void;
}

export default function IntentionOverlay({ onSave, onDismiss }: IntentionOverlayProps) {
  const [text, setText] = useState('');

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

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
        <p className="text-3xl mb-2">☕</p>
        <h2 className="text-lg font-bold text-text mb-1">{greeting}</h2>
        <p className="text-sm text-text-light mb-6">What&apos;s your intention for today?</p>

        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Today I want to..."
          autoFocus
          rows={3}
          className="w-full bg-card border border-border rounded-xl px-4 py-3 text-sm text-text placeholder:text-text-light/50 resize-none focus:border-accent-1 transition-colors"
        />

        <div className="flex gap-3 mt-5 justify-center">
          <button
            onClick={onDismiss}
            className="text-xs text-text-light hover:text-text px-4 py-2 transition-colors"
          >
            Skip for today
          </button>
          <button
            onClick={handleSave}
            className="bg-accent-1 text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-accent-2 transition-colors"
          >
            Set intention
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
