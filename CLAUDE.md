@AGENTS.md

# My Planner - Radial Clock Redesign

## Context
Single-page planner app with a **radial clock** day view, **bottom drawer** for tasks, **daily intentions & reflections**, and **focus/dim mode** for deep work. Coffee shop aesthetic (warm browns, caramel, honey), Nunito font, local storage persistence.

## Current Layout

```
┌──────────┬────────────────────────────────────────┐
│  ☕      │  CalendarHeader  [< Date >] D W M Y    │
│  my      │                                         │
│  planner │        Radial Clock (Day view)          │
│          │     or Week / Month / Year views        │
│  ──────  │                                         │
│  📤 Exp  │  ┌── Bottom Drawer (tasks + timer) ──┐ │
│  📥 Imp  │  └──────────────────────────────────┘  │
└──────────┴─────────────────────────────────────────┘
```

## Tech Stack
- Next.js 15 (App Router), Tailwind CSS v4, Framer Motion, @hello-pangea/dnd
- Local storage persistence, no backend
- Nunito font via next/font/google

## Data Model (`src/lib/types.ts`)
- **Task**: id, title, lifeArea, status (todo|done), createdDate, completedDate?, dailyDate
- **CalendarEvent**: id, title, date, startTime, endTime, color, isFocus?
- **DailyReflection**: date, intention?, intentionDismissed?, reflection?, reflectionDismissed?
- **PlannerData**: tasks[], events[], reflections[]
- **LifeArea**: work | health | creative | personal (with LIFE_AREA_CONFIG colors/emojis)
- **EventColor**: brown | green | gold | dark (with EVENT_COLOR_MAP hex values)

## Radial Clock Geometry (`src/lib/radialMath.ts`)
- SVG viewBox `0 0 500 500`, center `(250, 250)`, radius `200`
- 6AM-11PM (17 waking hours) mapped to **270° arc** (gap at bottom = sleeping hours)
- Arc starts at 225° (6AM) → sweeps clockwise to 135° (11PM)
- Events = colored thick-stroked arc `<path>` segments
- Overlapping events = concentric rings at offset radii
- Click detection: `svgPointToTime()` converts coordinates → snapped 15-min time

## State Architecture
```
page.tsx (owns all state)
  ├── useCalendar() → selectedDate, viewMode, nav
  ├── useTasks()    → tasks CRUD, getTasksForDate
  ├── useEvents()   → events CRUD, getEventsForDate  
  ├── useReflections() → intentions/reflections per day
  ├── useFocusMode()   → checks if focus event is active
  └── useTimer()       → pomodoro (self-contained)
       │
  ┌────┴────┐
CalendarPanel   BottomDrawer
(RadialDayView    (TaskInput, TaskList,
 Week/Month/Year)  FocusTimer)
```

## Key Components
- `RadialDayView.tsx` — SVG radial clock with event arcs, hour markers, time hand, click-to-add
- `BottomDrawer.tsx` — Framer Motion draggable (collapsed/peek/full), replaces old TaskPanel
- `IntentionOverlay.tsx` / `ReflectionOverlay.tsx` — morning/evening prompts
- `FocusDimOverlay.tsx` — dims UI when focus block is active
- `CalendarPanel.tsx` — orchestrates RadialDayView + Week/Month/Year views
- `EventPopover.tsx` — edit event modal (title, times, color, focus toggle)

## Features
- **Radial clock day view**: waking-hours arc, events as colored arcs, clock hand for now
- **Bottom drawer**: collapsible task backlog, schedule tasks onto clock via pin button
- **Daily intentions**: morning prompt for intention, evening prompt for reflection
- **Focus mode**: events marked isFocus dim the rest of the UI when active
- **4 calendar views**: Day (radial), Week, Month, Year
- **Pomodoro timer**: 25/5 min with circular progress
- **Export/import**: JSON data portability

## Color Palette
| Token | Hex | Name |
|-------|-----|------|
| --bg | #FAF5EF | Oat Milk |
| --card | #F3EBE0 | Light Latte |
| --accent-1 | #A0755A | Caramel |
| --accent-2 | #6B4C3B | Espresso |
| --accent-3 | #D4A96A | Honey |
| --text | #2E1F14 | Dark Roast |
| --success | #7B9971 | Sage Green |
| --danger | #C07070 | Dusty Rose |
