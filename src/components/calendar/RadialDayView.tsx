'use client';

import { useMemo, useState, useEffect, useCallback } from 'react';
import { CalendarEvent, EventColor, EVENT_COLOR_MAP, Task } from '@/lib/types';
import type { GoogleEvent } from '@/hooks/useGoogleCalendar';
import {
  CLOCK,
  timeToAngle,
  degToSvgPoint,
  describeArc,
  screenToSvg,
  svgPointToTime,
  formatHourShort,
  computeRadialRings,
  parseTime,
  toTimeString,
} from '@/lib/radialMath';
import RadialEventInput from './RadialEventInput';

interface RadialDayViewProps {
  date: string;
  events: CalendarEvent[];
  googleEvents?: GoogleEvent[];
  onAddEvent: (title: string, date: string, startTime: string, endTime: string, color: EventColor) => void;
  onEventClick: (event: CalendarEvent) => void;
  schedulingTask?: Task | null;
  onClockSchedule?: (startTime: string, endTime: string) => void;
}

const RING_OFFSET = 10;

export default function RadialDayView({ date, events, googleEvents = [], onAddEvent, onEventClick, schedulingTask, onClockSchedule }: RadialDayViewProps) {
  const [activeSlot, setActiveSlot] = useState<{ hour: number; minute: number } | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  const rings = useMemo(() => computeRadialRings(events), [events]);

  const isToday = date === currentTime.toISOString().split('T')[0];
  const nowAngle = timeToAngle(currentTime.getHours(), currentTime.getMinutes());
  const showTimeHand = isToday && currentTime.getHours() >= CLOCK.startHour && currentTime.getHours() <= CLOCK.endHour;

  // Background arc path
  const trackPath = useMemo(
    () => describeArc(CLOCK.cx, CLOCK.cy, CLOCK.radius, CLOCK.arcStartDeg, (CLOCK.arcStartDeg + CLOCK.arcSweepDeg) % 360),
    []
  );

  // Hour markers
  const hourMarkers = useMemo(() => {
    const markers = [];
    for (let h = CLOCK.startHour; h <= CLOCK.endHour; h++) {
      const angle = timeToAngle(h, 0);
      const tickInner = degToSvgPoint(angle, CLOCK.radius - 22);
      const tickOuter = degToSvgPoint(angle, CLOCK.radius + 22);
      const labelPos = degToSvgPoint(angle, CLOCK.radius + 36);
      markers.push({ hour: h, angle, tickInner, tickOuter, labelPos });
    }
    return markers;
  }, []);

  // Handle click on SVG to add event or schedule task
  const handleSvgClick = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const svgPt = screenToSvg(e.clientX, e.clientY, rect);
    const time = svgPointToTime(svgPt.x, svgPt.y);
    if (!time) return;

    // If scheduling a task, create event immediately
    if (schedulingTask && onClockSchedule) {
      const startTime = toTimeString(time.hour, time.minute);
      const endHour = Math.min(time.hour + 1, CLOCK.endHour);
      const endTime = toTimeString(endHour, time.minute);
      onClockSchedule(startTime, endTime);
      return;
    }

    setActiveSlot(time);
  }, [schedulingTask, onClockSchedule]);

  const handleEventSave = (title: string, eventDate: string, startTime: string, endTime: string, color: EventColor) => {
    onAddEvent(title, eventDate, startTime, endTime, color);
    setActiveSlot(null);
  };

  // Current time display
  const timeDisplay = currentTime.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return (
    <div className="flex-1 flex items-center justify-center overflow-hidden relative">
      <svg
        viewBox={`0 0 ${CLOCK.viewBox} ${CLOCK.viewBox}`}
        className="w-full h-full max-w-[600px] max-h-[600px]"
        onClick={handleSvgClick}
      >
        {/* Background track */}
        <path
          d={trackPath}
          fill="none"
          stroke="var(--border)"
          strokeWidth={CLOCK.trackWidth}
          strokeLinecap="round"
          opacity={0.5}
        />

        {/* Hour markers */}
        {hourMarkers.map(({ hour, tickInner, tickOuter, labelPos }) => (
          <g key={hour}>
            <line
              x1={tickInner.x} y1={tickInner.y}
              x2={tickOuter.x} y2={tickOuter.y}
              stroke="var(--border)"
              strokeWidth={hour % 3 === 0 ? 2 : 1}
              opacity={hour % 3 === 0 ? 0.8 : 0.4}
            />
            {hour % 3 === 0 && (
              <text
                x={labelPos.x} y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="text-[11px]"
                fill="var(--text-light)"
              >
                {formatHourShort(hour)}
              </text>
            )}
          </g>
        ))}

        {/* Event arcs */}
        {events.map((event, i) => {
          const start = parseTime(event.startTime);
          const end = parseTime(event.endTime);
          const startAngle = timeToAngle(start.hour, start.minute);
          const endAngle = timeToAngle(end.hour, end.minute);
          const color = EVENT_COLOR_MAP[event.color];
          const ringData = rings.get(event.id);
          const ringOffset = ringData ? ringData.ring * RING_OFFSET : 0;
          const radius = CLOCK.radius - ringOffset;

          const eventPath = describeArc(CLOCK.cx, CLOCK.cy, radius, startAngle, endAngle);

          // Mid-angle for label
          let sweep = endAngle - startAngle;
          if (sweep < 0) sweep += 360;
          const midAngle = (startAngle + sweep / 2) % 360;
          const labelPos = degToSvgPoint(midAngle, radius);

          return (
            <g
              key={event.id}
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                onEventClick(event);
              }}
            >
              <path
                d={eventPath}
                fill="none"
                stroke={color}
                strokeWidth={CLOCK.eventArcWidth}
                strokeLinecap="round"
                opacity={0.7}
                className="transition-opacity hover:opacity-100"
              />
              {/* Focus glow */}
              {event.isFocus && (
                <path
                  d={eventPath}
                  fill="none"
                  stroke={color}
                  strokeWidth={CLOCK.eventArcWidth + 8}
                  strokeLinecap="round"
                  opacity={0.15}
                  className="focus-event-glow"
                />
              )}
              {/* Event label */}
              {sweep > 15 && (
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="text-[10px] font-medium pointer-events-none"
                  fill="var(--text)"
                >
                  {event.title.length > 14 ? event.title.slice(0, 14) + '...' : event.title}
                </text>
              )}
            </g>
          );
        })}

        {/* Google Calendar events — embedded within the arc track */}
        {googleEvents.filter(e => !e.allDay).map((gEvent) => {
          const [sh, sm] = gEvent.startTime.split(':').map(Number);
          const [eh, em] = gEvent.endTime.split(':').map(Number);

          if (sh < CLOCK.startHour && eh <= CLOCK.startHour) return null;
          if (sh > CLOCK.endHour) return null;

          const startAngle = timeToAngle(Math.max(sh, CLOCK.startHour), sh < CLOCK.startHour ? 0 : sm);
          const endAngle = timeToAngle(Math.min(eh, CLOCK.endHour), eh > CLOCK.endHour ? 0 : em);

          const gPath = describeArc(CLOCK.cx, CLOCK.cy, CLOCK.radius, startAngle, endAngle);

          let sweep = endAngle - startAngle;
          if (sweep < 0) sweep += 360;
          const midAngle = (startAngle + sweep / 2) % 360;
          const labelPos = degToSvgPoint(midAngle, CLOCK.radius);

          return (
            <g key={`gcal-${gEvent.id}`} className="gcal-event-group">
              {/* Event arc — fills the track band */}
              <path
                d={gPath}
                fill="none"
                stroke={gEvent.calendarColor}
                strokeWidth={CLOCK.trackWidth}
                strokeLinecap="round"
                opacity={0.45}
                className="transition-opacity"
              />
              {/* Hover label — hidden by default, shown on hover via CSS */}
              <text
                x={labelPos.x}
                y={labelPos.y}
                textAnchor="middle"
                dominantBaseline="central"
                className="text-[9px] font-semibold pointer-events-none gcal-label"
                fill="var(--text)"
                opacity={0}
              >
                {gEvent.title.length > 16 ? gEvent.title.slice(0, 16) + '...' : gEvent.title}
              </text>
            </g>
          );
        })}

        {/* Current time hand */}
        {showTimeHand && (() => {
          const handInner = degToSvgPoint(nowAngle, 40);
          const handOuter = degToSvgPoint(nowAngle, CLOCK.radius - 24);
          const handTip = degToSvgPoint(nowAngle, CLOCK.radius + 24);
          return (
            <g>
              <line
                x1={handInner.x} y1={handInner.y}
                x2={handOuter.x} y2={handOuter.y}
                stroke="var(--danger)"
                strokeWidth={2}
                strokeLinecap="round"
              />
              <circle cx={handTip.x} cy={handTip.y} r={4} fill="var(--danger)" />
              <circle cx={CLOCK.cx} cy={CLOCK.cy} r={4} fill="var(--danger)" />
            </g>
          );
        })()}

        {/* Center info */}
        <text
          x={CLOCK.cx}
          y={CLOCK.cy - 8}
          textAnchor="middle"
          dominantBaseline="central"
          className="text-[18px] font-bold"
          fill="var(--text)"
        >
          {timeDisplay}
        </text>
        <text
          x={CLOCK.cx}
          y={CLOCK.cy + 14}
          textAnchor="middle"
          dominantBaseline="central"
          className="text-[10px]"
          fill="var(--text-light)"
        >
          {(() => {
            const total = events.length + googleEvents.filter(e => !e.allDay).length;
            return total > 0 ? `${total} event${total > 1 ? 's' : ''}` : 'Click arc to add';
          })()}
        </text>
      </svg>

      {/* Inline event input overlay */}
      {activeSlot && (
        <RadialEventInput
          hour={activeSlot.hour}
          minute={activeSlot.minute}
          date={date}
          onSave={handleEventSave}
          onCancel={() => setActiveSlot(null)}
        />
      )}
    </div>
  );
}
