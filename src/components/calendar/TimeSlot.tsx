'use client';

interface TimeSlotProps {
  hour: number;
  isCurrentHour: boolean;
  onClick: () => void;
}

function formatHour(hour: number): string {
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}

export default function TimeSlot({ hour, isCurrentHour, onClick }: TimeSlotProps) {
  return (
    <div
      className={`flex h-[60px] border-b border-border/50 group cursor-pointer ${
        isCurrentHour ? 'bg-accent-1/5' : 'hover:bg-accent-1/3'
      }`}
      onClick={onClick}
    >
      <div className="w-16 flex-shrink-0 pr-2 pt-0 text-right">
        <span className="text-[10px] text-text-light/70 -mt-2 block">{formatHour(hour)}</span>
      </div>
      <div className="flex-1 border-l border-border/50 relative" />
    </div>
  );
}
