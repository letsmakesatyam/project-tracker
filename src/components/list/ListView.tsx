import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { useStore, useFilteredTasks } from '../../store/useStore';
import { Task, SortField, SortDirection, Status } from '../../types';
import { USERS } from '../../utils/seedData';
import { PRIORITY_ORDER, STATUS_LABELS, STATUS_COLORS } from '../../utils/priorityUtils';
import { DateLabel } from '../ui/DateLabel';
import { Avatar } from '../ui/Avatar';
import { PriorityBadge } from '../ui/PriorityBadge';
import { TaskCollabIndicators } from '../ui/CollabAvatars';

const ROW_HEIGHT = 52;
const BUFFER = 5;
const ALL_STATUSES: Status[] = ['todo', 'in-progress', 'in-review', 'done'];

// ── Inline status dropdown ───────────────────────────────────────────────────
function StatusDropdown({ task }: { task: Task }) {
  const updateTaskStatus = useStore((s) => s.updateTaskStatus);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const color = STATUS_COLORS[task.status];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold
          bg-white/5 hover:bg-white/10 border border-white/8 transition-colors"
        style={{ color }}
      >
        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
        {STATUS_LABELS[task.status]}
        <svg className="flex-shrink-0" width="10" height="6" viewBox="0 0 10 6" fill="none">
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 bg-[#1a2035] border border-white/10
          rounded-xl shadow-2xl shadow-black/50 z-50 min-w-[148px] py-1 overflow-hidden">
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => { updateTaskStatus(task.id, s); setOpen(false); }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium
                hover:bg-white/5 transition-colors text-left
                ${task.status === s ? 'text-white bg-white/5' : 'text-slate-300'}`}
            >
              <span className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: STATUS_COLORS[s] }} />
              {STATUS_LABELS[s]}
              {task.status === s && (
                <svg className="ml-auto" width="10" height="8" viewBox="0 0 10 8" fill="none">
                  <path d="M1 4l3 3 5-6" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Sort indicator icon ─────────────────────────────────────────────────────
function SortIcon({ active, direction }: { active: boolean; direction: SortDirection }) {
  return (
    <span className={`ml-1 inline-flex flex-col gap-[2px] transition-colors ${active ? 'text-indigo-400' : 'text-slate-700'}`}>
      <svg width="8" height="5" viewBox="0 0 8 5" fill="currentColor"
        opacity={active && direction === 'asc' ? 1 : 0.4}>
        <path d="M4 0L8 5H0L4 0z" />
      </svg>
      <svg width="8" height="5" viewBox="0 0 8 5" fill="currentColor"
        opacity={active && direction === 'desc' ? 1 : 0.4}>
        <path d="M4 5L0 0H8L4 5z" />
      </svg>
    </span>
  );
}

// ── Main ListView component ─────────────────────────────────────────────────
export const ListView: React.FC = () => {
  const { sort, setSort, clearFilters } = useStore();
  const tasks = useFilteredTasks();

  // Sorted tasks (memoised)
  const sorted = useMemo(() => {
    return [...tasks].sort((a, b) => {
      let cmp = 0;
      if (sort.field === 'title')    cmp = a.title.localeCompare(b.title);
      if (sort.field === 'priority') cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (sort.field === 'dueDate')  cmp = a.dueDate.localeCompare(b.dueDate);
      return sort.direction === 'asc' ? cmp : -cmp;
    });
  }, [tasks, sort]);

  // Toggle sort field / direction
  const handleSort = (field: SortField) => {
    setSort({
      field,
      direction: sort.field === field && sort.direction === 'asc' ? 'desc' : 'asc',
    });
  };

  // ── Virtual scroll state ──────────────────────────────────────────────────
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewportH, setViewportH] = useState(600);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setViewportH(el.clientHeight));
    ro.observe(el);
    setViewportH(el.clientHeight);
    return () => ro.disconnect();
  }, []);

  const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const startIdx = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const visible  = Math.ceil(viewportH / ROW_HEIGHT) + BUFFER * 2;
  const endIdx   = Math.min(sorted.length, startIdx + visible);
  const totalH   = sorted.length * ROW_HEIGHT;
  const offsetY  = startIdx * ROW_HEIGHT;

  // ── Empty state ───────────────────────────────────────────────────────────
  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-6">
        <div className="w-20 h-20 rounded-2xl bg-white/5 flex items-center justify-center">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <path d="M6 18h24M12 9l6-6 6 6M12 27l6 6 6-6" stroke="#334155" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <p className="text-slate-300 font-semibold text-base mb-1">No tasks match your filters</p>
          <p className="text-slate-600 text-sm">Adjust or remove filters to see tasks</p>
        </div>
        <button
          onClick={clearFilters}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold
            rounded-xl transition-colors shadow-lg shadow-indigo-900/30"
        >
          Clear all filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* ── Table header ── */}
      <div className="flex items-center px-6 h-10 border-b border-white/5 bg-[#0f1420]
        flex-shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-500 gap-0">
        {/* Title */}
        <div className="flex-1 min-w-0 pr-4">
          <button onClick={() => handleSort('title')}
            className="flex items-center hover:text-slate-300 transition-colors">
            Task
            <SortIcon active={sort.field === 'title'} direction={sort.direction} />
          </button>
        </div>
        {/* Priority */}
        <div className="w-28 flex-shrink-0">
          <button onClick={() => handleSort('priority')}
            className="flex items-center hover:text-slate-300 transition-colors">
            Priority
            <SortIcon active={sort.field === 'priority'} direction={sort.direction} />
          </button>
        </div>
        {/* Status */}
        <div className="w-40 flex-shrink-0">Status</div>
        {/* Due date */}
        <div className="w-28 flex-shrink-0">
          <button onClick={() => handleSort('dueDate')}
            className="flex items-center hover:text-slate-300 transition-colors">
            Due
            <SortIcon active={sort.field === 'dueDate'} direction={sort.direction} />
          </button>
        </div>
        {/* Assignee */}
        <div className="w-32 flex-shrink-0">Assignee</div>
        {/* Viewers */}
        <div className="w-16 flex-shrink-0">Viewing</div>
      </div>

      {/* ── Virtual scroll container ── */}
      <div ref={containerRef} className="flex-1 overflow-y-auto custom-scrollbar" onScroll={onScroll}>
        {/* Full-height spacer — gives the scrollbar the right size */}
        <div style={{ height: totalH, position: 'relative' }}>
          {/* Rendered rows, shifted to the correct position */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, transform: `translateY(${offsetY}px)` }}>
            {sorted.slice(startIdx, endIdx).map((task) => {
              const user = USERS.find((u) => u.id === task.assigneeId);
              return (
                <div
                  key={task.id}
                  className="flex items-center px-6 border-b border-white/[0.035]
                    hover:bg-white/[0.02] transition-colors"
                  style={{ height: ROW_HEIGHT }}
                >
                  {/* Title */}
                  <div className="flex-1 min-w-0 pr-4">
                    <p className="text-sm text-slate-200 font-medium truncate">{task.title}</p>
                    <p className="text-[10px] font-mono text-slate-700">#{task.id.replace('task-', '')}</p>
                  </div>
                  {/* Priority */}
                  <div className="w-28 flex-shrink-0">
                    <PriorityBadge priority={task.priority} />
                  </div>
                  {/* Status inline dropdown */}
                  <div className="w-40 flex-shrink-0">
                    <StatusDropdown task={task} />
                  </div>
                  {/* Due date */}
                  <div className="w-28 flex-shrink-0">
                    <DateLabel dueDate={task.dueDate} />
                  </div>
                  {/* Assignee */}
                  <div className="w-32 flex-shrink-0 flex items-center gap-2">
                    {user && (
                      <>
                        <Avatar user={user} size="sm" />
                        <span className="text-xs text-slate-400 truncate">{user.name.split(' ')[0]}</span>
                      </>
                    )}
                  </div>
                  {/* Collab indicators */}
                  <div className="w-16 flex-shrink-0">
                    <TaskCollabIndicators taskId={task.id} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Footer: row count + virtual scroll debug ── */}
      <div className="px-6 py-2 border-t border-white/5 bg-[#0f1420] flex-shrink-0
        flex items-center justify-between">
        <span className="text-[11px] text-slate-600 font-mono">
          {sorted.length} tasks
        </span>
        <span className="text-[11px] text-slate-700 font-mono">
          rendering rows {startIdx + 1}–{endIdx} of {sorted.length}
        </span>
      </div>
    </div>
  );
};
