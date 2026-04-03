'use client';

import { useState } from 'react';
import { LifeArea, LIFE_AREA_CONFIG } from '@/lib/types';

interface TaskInputProps {
  onAdd: (title: string, lifeArea: LifeArea) => void;
}

export default function TaskInput({ onAdd }: TaskInputProps) {
  const [title, setTitle] = useState('');
  const [lifeArea, setLifeArea] = useState<LifeArea>('personal');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(title.trim(), lifeArea);
    setTitle('');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <div className="flex gap-1.5">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Add a task..."
          className="flex-1 bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text placeholder:text-text-light/50 focus:border-accent-1 transition-colors"
        />
        <button
          type="submit"
          className="bg-accent-1 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-accent-2 transition-colors flex-shrink-0"
        >
          +
        </button>
      </div>
      <div className="flex gap-1">
        {Object.entries(LIFE_AREA_CONFIG).map(([key, config]) => (
          <button
            key={key}
            type="button"
            onClick={() => setLifeArea(key as LifeArea)}
            className={`text-[10px] px-2 py-1 rounded-full transition-all ${
              lifeArea === key
                ? 'font-medium'
                : 'opacity-50 hover:opacity-80'
            }`}
            style={{
              backgroundColor: config.color + (lifeArea === key ? '30' : '15'),
              color: config.color,
            }}
          >
            {config.emoji} {config.label}
          </button>
        ))}
      </div>
    </form>
  );
}
