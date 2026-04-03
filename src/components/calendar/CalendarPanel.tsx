'use client';

import { useState } from 'react';
import { CalendarEvent, Task, ViewMode, EventColor } from '@/lib/types';
import type { GoogleEvent } from '@/hooks/useGoogleCalendar';
import CalendarHeader from './CalendarHeader';
import RadialDayView from './RadialDayView';
import WeekView from './WeekView';
import MonthView from './MonthView';
import YearView from './YearView';
import EventPopover from './EventPopover';

interface CalendarPanelProps {
  selectedDate: Date;
  selectedDateISO: string;
  viewMode: ViewMode;
  headerLabel: string;
  weekDates: Date[];
  monthGrid: Date[][];
  yearMonths: Date[];
  onDateSelect: (date: Date) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onNavigateBack: () => void;
  onNavigateForward: () => void;
  onGoToToday: () => void;
  events: CalendarEvent[];
  tasks: Task[];
  onAddEvent: (title: string, date: string, startTime: string, endTime: string, color: EventColor) => CalendarEvent;
  onUpdateEvent: (id: string, updates: Partial<Omit<CalendarEvent, 'id'>>) => void;
  onDeleteEvent: (id: string) => void;
  getEventsForDate: (date: string) => CalendarEvent[];
  googleEvents?: GoogleEvent[];
  schedulingTask?: Task | null;
  onClockSchedule?: (startTime: string, endTime: string) => void;
}

export default function CalendarPanel({
  selectedDate,
  selectedDateISO,
  viewMode,
  headerLabel,
  weekDates,
  monthGrid,
  yearMonths,
  onDateSelect,
  onViewModeChange,
  onNavigateBack,
  onNavigateForward,
  onGoToToday,
  events,
  tasks,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  getEventsForDate,
  googleEvents,
  schedulingTask,
  onClockSchedule,
}: CalendarPanelProps) {
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

  const handleEventClick = (event: CalendarEvent) => {
    setEditingEvent(event);
  };

  const handleResize = (eventId: string, newEndTime: string) => {
    onUpdateEvent(eventId, { endTime: newEndTime });
  };

  return (
    <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
      <CalendarHeader
        headerLabel={headerLabel}
        viewMode={viewMode}
        onViewModeChange={onViewModeChange}
        onNavigateBack={onNavigateBack}
        onNavigateForward={onNavigateForward}
        onGoToToday={onGoToToday}
      />

      {viewMode === 'day' && (
        <RadialDayView
          date={selectedDateISO}
          events={getEventsForDate(selectedDateISO)}
          googleEvents={googleEvents}
          onAddEvent={onAddEvent}
          onEventClick={handleEventClick}
          schedulingTask={schedulingTask}
          onClockSchedule={onClockSchedule}
        />
      )}

      {viewMode === 'week' && (
        <WeekView
          weekDates={weekDates}
          selectedDateISO={selectedDateISO}
          events={events}
          onDateSelect={(date) => onDateSelect(date)}
          onAddEvent={onAddEvent}
          onEventClick={handleEventClick}
          onResizeEvent={handleResize}
          onSwitchToDay={(date) => {
            onDateSelect(date);
            onViewModeChange('day');
          }}
        />
      )}

      {viewMode === 'month' && (
        <MonthView
          monthGrid={monthGrid}
          selectedDate={selectedDate}
          selectedDateISO={selectedDateISO}
          events={events}
          tasks={tasks}
          onDateSelect={(date) => onDateSelect(date)}
          onSwitchToDay={(date) => {
            onDateSelect(date);
            onViewModeChange('day');
          }}
        />
      )}

      {viewMode === 'year' && (
        <YearView
          yearMonths={yearMonths}
          selectedDate={selectedDate}
          events={events}
          tasks={tasks}
          onMonthClick={(date) => {
            onDateSelect(date);
            onViewModeChange('month');
          }}
        />
      )}

      {editingEvent && (
        <EventPopover
          event={editingEvent}
          onUpdate={onUpdateEvent}
          onDelete={onDeleteEvent}
          onClose={() => setEditingEvent(null)}
        />
      )}
    </div>
  );
}
