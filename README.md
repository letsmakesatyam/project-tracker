# Velozity Project Tracker

A fully functional multi-view project management UI built with React + TypeScript + Tailwind CSS.

## Features
- **Kanban Board** — drag-and-drop between columns (custom, no libraries)
- **List View** — sortable table with virtual scrolling (500+ tasks, custom implementation)
- **Timeline / Gantt View** — horizontal bar chart across current month
- **Live Collaboration Indicators** — simulated real-time user presence
- **Filters + URL State** — shareable, bookmarkable filter state via query params
- **Responsive** — works on desktop (1280px+) and tablet (768px)

## Tech Stack
- React 18 + TypeScript
- Zustand (state management)
- Tailwind CSS (no component libraries)
- Vite

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

## State Management Decision: Zustand

Zustand was chosen over React Context + useReducer because:
1. **No boilerplate** — no providers, reducers, or action types needed
2. **Fine-grained subscriptions** — components only re-render when their specific slice changes
3. **Performance** — critical for 500+ task list; Context would re-render entire tree on every state change
4. **Simpler async** — future WebSocket integration is trivial with Zustand
5. **DevTools support** — easy debugging with Redux DevTools middleware

## Virtual Scrolling Implementation

The List View renders only the visible rows plus a 5-row buffer above and below:

1. A `ResizeObserver` tracks the container height
2. `onScroll` updates `scrollTop` state
3. `startIndex = floor(scrollTop / ROW_HEIGHT) - BUFFER`
4. `endIndex = startIndex + ceil(height / ROW_HEIGHT) + BUFFER * 2`
5. A full-height spacer div (`sorted.length * ROW_HEIGHT`) maintains correct scrollbar size
6. Visible rows are positioned with `translateY(startIndex * ROW_HEIGHT)` inside the spacer
7. Result: DOM always contains ~20-30 rows regardless of dataset size (tested at 500+)

## Drag-and-Drop Implementation

Custom HTML5 Drag Events — no libraries:

1. `draggable` attribute on each card; `onDragStart` captures `taskId` via ref
2. Original card shows a ghost placeholder (same height, dashed border) in its column
3. A native drag image is cloned from the card DOM node, styled with rotation + shadow, appended to body, set as drag image, then immediately removed
4. `onDragOver` on each column sets `dragOverStatus` → subtle background highlight
5. `onDrop` calls `moveTask(taskId, newStatus)` in the Zustand store
6. `onDragEnd` cleans up if dropped outside a valid column (snap-back via opacity reset)
7. Touch support: `onPointerDown` handlers can be extended for full touch drag

## If I Had More Time

I would refactor the drag-and-drop to use Pointer Events exclusively (replacing the HTML5 Drag API) for better cross-device consistency, smoother ghost card following the cursor in real-time, and proper touch device support with visual feedback during drag on mobile. The current HTML5 implementation works on desktop but the ghost card animation is constrained by browser defaults.

## Lighthouse Score

Run `npm run build && npm run preview` then audit in Chrome DevTools.
Target: 85+ on Desktop Performance.

Key optimizations:
- Virtual scrolling keeps DOM nodes low (~20-30 rows visible)
- No heavy libraries (no MUI, no Ant Design)
- Code-split by view (could be lazy-loaded for further gains)
- Zustand's selective subscriptions prevent cascade re-renders
