'use client';

import { useState, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import AppSidebar from '@/components/layout/AppSidebar';
import CalendarPanel from '@/components/calendar/CalendarPanel';
import BottomDrawer from '@/components/tasks/BottomDrawer';
import IntentionOverlay from '@/components/daily/IntentionOverlay';
import ReflectionOverlay from '@/components/daily/ReflectionOverlay';
import FocusDimOverlay from '@/components/daily/FocusDimOverlay';
import { useCalendar } from '@/hooks/useCalendar';
import { useTasks } from '@/hooks/useTasks';
import { useEvents } from '@/hooks/useEvents';
import { useReflections } from '@/hooks/useReflections';
import { useFocusMode } from '@/hooks/useFocusMode';
import { useGoogleCalendar } from '@/hooks/useGoogleCalendar';
import { LifeArea, Task } from '@/lib/types';

export default function PlannerPage() {
  const calendar = useCalendar();
  const { tasks, addTask, toggleTask, updateTask, deleteTask, getTasksForDate } = useTasks();
  const { events, addEvent, updateEvent, deleteEvent, getEventsForDate } = useEvents();
  const reflections = useReflections();
  const { isFocusActive, activeEvent } = useFocusMode(events, calendar.selectedDateISO);
  const { googleEvents } = useGoogleCalendar(calendar.selectedDateISO);

  const selectedTasks = getTasksForDate(calendar.selectedDateISO);
  const todayReflection = reflections.getReflection(calendar.selectedDateISO);

  // Schedule-to-clock flow
  const [schedulingTask, setSchedulingTask] = useState<Task | null>(null);

  const handleAddTask = useCallback((title: string, lifeArea: LifeArea) => {
    addTask(title, lifeArea, calendar.selectedDateISO);
  }, [addTask, calendar.selectedDateISO]);

  const handleScheduleTask = useCallback((task: Task) => {
    setSchedulingTask(task);
  }, []);

  const handleCancelSchedule = useCallback(() => {
    setSchedulingTask(null);
  }, []);

  const handleClockSchedule = useCallback((startTime: string, endTime: string) => {
    if (!schedulingTask) return;
    addEvent(schedulingTask.title, calendar.selectedDateISO, startTime, endTime, 'brown');
    setSchedulingTask(null);
  }, [schedulingTask, addEvent, calendar.selectedDateISO]);

  // Intention/reflection visibility
  const showIntention = reflections.shouldShowIntention(calendar.selectedDateISO);
  const showReflection = !showIntention && reflections.shouldShowReflection(calendar.selectedDateISO);

  const tasksDone = selectedTasks.filter((t) => t.status === 'done').length;

  return (
    <div className={`flex h-full ${isFocusActive ? 'focus-active' : ''}`}>
      <AppSidebar
        selectedDate={calendar.selectedDate}
        onDateSelect={calendar.setSelectedDate}
        googleEvents={googleEvents}
        todayReflection={todayReflection ?? undefined}
        tasksDone={tasksDone}
        tasksTotal={selectedTasks.length}
      />
      <div className="flex-1 flex flex-col relative overflow-hidden">
        <CalendarPanel
          selectedDate={calendar.selectedDate}
          selectedDateISO={calendar.selectedDateISO}
          viewMode={calendar.viewMode}
          headerLabel={calendar.headerLabel}
          weekDates={calendar.weekDates}
          monthGrid={calendar.monthGrid}
          yearMonths={calendar.yearMonths}
          onDateSelect={calendar.setSelectedDate}
          onViewModeChange={calendar.setViewMode}
          onNavigateBack={calendar.navigateBack}
          onNavigateForward={calendar.navigateForward}
          onGoToToday={calendar.goToToday}
          events={events}
          tasks={tasks}
          onAddEvent={addEvent}
          onUpdateEvent={updateEvent}
          onDeleteEvent={deleteEvent}
          getEventsForDate={getEventsForDate}
          googleEvents={googleEvents}
          schedulingTask={schedulingTask}
          onClockSchedule={handleClockSchedule}
        />
        <BottomDrawer
          selectedDate={calendar.selectedDate}
          tasks={selectedTasks}
          onAddTask={handleAddTask}
          onToggleTask={toggleTask}
          onUpdateTask={updateTask}
          onDeleteTask={deleteTask}
          schedulingTask={schedulingTask}
          onScheduleTask={handleScheduleTask}
          onCancelSchedule={handleCancelSchedule}
        />
      </div>

      {/* Focus dim overlay */}
      <AnimatePresence>
        {isFocusActive && activeEvent && (
          <FocusDimOverlay activeEvent={activeEvent} />
        )}
      </AnimatePresence>

      {/* Intention overlay */}
      <AnimatePresence>
        {showIntention && (
          <IntentionOverlay
            onSave={(text) => reflections.saveIntention(calendar.selectedDateISO, text)}
            onDismiss={() => reflections.dismissIntention(calendar.selectedDateISO)}
          />
        )}
      </AnimatePresence>

      {/* Reflection overlay */}
      <AnimatePresence>
        {showReflection && (
          <ReflectionOverlay
            intention={todayReflection?.intention}
            tasksDone={tasksDone}
            tasksTotal={selectedTasks.length}
            onSave={(text) => reflections.saveReflection(calendar.selectedDateISO, text)}
            onDismiss={() => reflections.dismissReflection(calendar.selectedDateISO)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
