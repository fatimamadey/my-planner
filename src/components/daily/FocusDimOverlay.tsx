'use client';

import { CalendarEvent } from '@/lib/types';
import { motion } from 'framer-motion';

interface FocusDimOverlayProps {
  activeEvent: CalendarEvent;
}

export default function FocusDimOverlay({ activeEvent }: FocusDimOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed inset-0 z-40 pointer-events-none"
    >
      {/* Dim scrim — pointer-events-none lets clicks pass through */}
      <div className="absolute inset-0 bg-text/8 backdrop-blur-[1px]" />

      {/* Focus badge in top center */}
      <div className="absolute top-16 left-1/2 -translate-x-1/2 pointer-events-auto">
        <div className="bg-bg border border-accent-1/30 rounded-full px-4 py-1.5 shadow-lg flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-accent-1 animate-pulse" />
          <span className="text-xs font-medium text-accent-1">
            🎯 Focus: {activeEvent.title}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
