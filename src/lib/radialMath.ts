import { CalendarEvent } from './types';

export const CLOCK = {
  cx: 250,
  cy: 250,
  radius: 200,
  arcStartDeg: 225,   // 6 AM position (clockwise from 12 o'clock)
  arcSweepDeg: 270,   // total arc sweep
  startHour: 6,
  endHour: 23,
  totalMinutes: 17 * 60, // 1020
  viewBox: 500,
  trackWidth: 40,
  eventArcWidth: 34,
} as const;

/** Parse "HH:MM" to { hour, minute } */
export function parseTime(time: string): { hour: number; minute: number } {
  const [h, m] = time.split(':').map(Number);
  return { hour: h, minute: m };
}

/** Format hour to short label: "6a", "12p", "5p" */
export function formatHourShort(hour: number): string {
  if (hour === 0) return '12a';
  if (hour < 12) return `${hour}a`;
  if (hour === 12) return '12p';
  return `${hour - 12}p`;
}

/** Convert time to angle in degrees (clockwise from 12 o'clock / top) */
export function timeToAngle(hour: number, minute: number): number {
  const totalMinutes = hour * 60 + minute;
  const minutesSinceStart = totalMinutes - CLOCK.startHour * 60;
  const fraction = Math.max(0, Math.min(1, minutesSinceStart / CLOCK.totalMinutes));
  return (CLOCK.arcStartDeg + fraction * CLOCK.arcSweepDeg) % 360;
}

/** Convert angle back to { hour, minute }, snapped to 15-min increments */
export function angleToTime(angleDeg: number): { hour: number; minute: number } {
  let fromStart = angleDeg - CLOCK.arcStartDeg;
  if (fromStart < 0) fromStart += 360;

  const fraction = Math.max(0, Math.min(1, fromStart / CLOCK.arcSweepDeg));
  const totalMinutes = CLOCK.startHour * 60 + fraction * CLOCK.totalMinutes;
  const snapped = Math.round(totalMinutes / 15) * 15;
  const hour = Math.floor(snapped / 60);
  const minute = snapped % 60;
  return { hour: Math.min(hour, CLOCK.endHour), minute: minute % 60 };
}

/** Convert clock-angle to SVG (x, y) */
export function degToSvgPoint(
  deg: number,
  radius: number,
  cx: number = CLOCK.cx,
  cy: number = CLOCK.cy
): { x: number; y: number } {
  // SVG: 0deg points right. We measure clockwise from top (12 o'clock).
  // Subtract 90 to convert our "clockwise from top" to SVG convention.
  const rad = ((deg - 90) * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

/** Generate SVG arc path `d` attribute (clockwise) */
export function describeArc(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const start = degToSvgPoint(startDeg, r, cx, cy);
  const end = degToSvgPoint(endDeg, r, cx, cy);

  let sweep = endDeg - startDeg;
  if (sweep < 0) sweep += 360;

  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
}

/** Check if SVG click coordinates land on the arc track. Returns angle or null. */
export function svgPointToAngle(
  svgX: number,
  svgY: number,
  tolerance = 35
): number | null {
  const dx = svgX - CLOCK.cx;
  const dy = svgY - CLOCK.cy;
  const distance = Math.sqrt(dx * dx + dy * dy);

  // Must be near the arc radius
  if (Math.abs(distance - CLOCK.radius) > tolerance) return null;

  // Calculate angle (clockwise from top)
  let angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  if (angleDeg < 0) angleDeg += 360;

  // Check if within arc range (gap is between 135° and 225°)
  // The arc goes from 225° clockwise through 360°/0° to 135°
  // So the GAP is 135° to 225°.
  if (angleDeg >= 135 && angleDeg <= 225) return null;

  return angleDeg;
}

/** Convert SVG click coordinates to nearest time on the arc */
export function svgPointToTime(svgX: number, svgY: number): { hour: number; minute: number } | null {
  const angle = svgPointToAngle(svgX, svgY);
  if (angle === null) return null;
  return angleToTime(angle);
}

/** Convert screen click on SVG element to viewBox coordinates */
export function screenToSvg(
  clientX: number,
  clientY: number,
  svgRect: DOMRect
): { x: number; y: number } {
  const scaleX = CLOCK.viewBox / svgRect.width;
  const scaleY = CLOCK.viewBox / svgRect.height;
  return {
    x: (clientX - svgRect.left) * scaleX,
    y: (clientY - svgRect.top) * scaleY,
  };
}

/** Pad hour/minute to "HH:MM" */
export function toTimeString(hour: number, minute: number): string {
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

/** Compute concentric ring assignments for overlapping events */
export function computeRadialRings(
  events: CalendarEvent[]
): Map<string, { ring: number; totalRings: number }> {
  const result = new Map<string, { ring: number; totalRings: number }>();
  if (events.length === 0) return result;

  const sorted = [...events].sort((a, b) => a.startTime.localeCompare(b.startTime));

  // Group transitively overlapping events
  const groups: CalendarEvent[][] = [];
  for (const event of sorted) {
    let merged = false;
    for (const group of groups) {
      if (group.some((e) => e.startTime < event.endTime && event.startTime < e.endTime)) {
        group.push(event);
        merged = true;
        break;
      }
    }
    if (!merged) groups.push([event]);
  }

  for (const group of groups) {
    const rings: CalendarEvent[][] = [];
    for (const event of group) {
      let placed = false;
      for (let r = 0; r < rings.length; r++) {
        const last = rings[r][rings[r].length - 1];
        if (last.endTime <= event.startTime) {
          rings[r].push(event);
          result.set(event.id, { ring: r, totalRings: 0 });
          placed = true;
          break;
        }
      }
      if (!placed) {
        result.set(event.id, { ring: rings.length, totalRings: 0 });
        rings.push([event]);
      }
    }
    for (const event of group) {
      const entry = result.get(event.id);
      if (entry) entry.totalRings = rings.length;
    }
  }

  return result;
}
