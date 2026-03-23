import React, { useRef, useMemo } from 'react';
import { useFilteredTasks } from '../../store/useStore';
import { getCurrentMonthDays, today } from '../../utils/dateUtils';
import { PRIORITY_COLORS } from '../../utils/priorityUtils';
import { USERS } from '../../utils/seedData';
import { TaskCollabIndicators } from '../ui/CollabAvatars';

const DAY_W = 38;
const ROW_H = 44;
const LABEL_W = 210;

export const TimelineView: React.FC = () => {
  const tasks = useFilteredTasks();
  const days = useMemo(() => getCurrentMonthDays(), []);
  const todayStr = today();
  const bodyRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  const todayIdx = days.findIndex((d) => d.date === todayStr);
  const totalW = days.length * DAY_W;

  // Sync horizontal scroll between header and body
  const onBodyScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (headerRef.current) headerRef.current.scrollLeft = e.currentTarget.scrollLeft;
  };

  const monthStart = days[0]?.date ?? '';
  const monthEnd = days[days.length - 1]?.date ?? '';

  const now = new Date();
  const monthTitle = now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Top bar: month label */}
      <div className="flex items-center px-6 h-9 border-b border-white/5 bg-[#0f1420] flex-shrink-0">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{monthTitle}</span>
        <span className="ml-3 text-[11px] text-slate-700 font-mono">{tasks.length} tasks</span>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Fixed label column ─────────────────────────────────────────── */}
        <div className="flex flex-col flex-shrink-0 border-r border-white/5" style={{ width: LABEL_W }}>
          {/* Header for label column */}
          <div className="h-10 flex-shrink-0 bg-[#0f1420] border-b border-white/5 flex items-end px-4 pb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">Task</span>
          </div>
          {/* Scrollable labels (mirrors body scroll via JS) */}
          <div className="flex-1 overflow-y-hidden" id="label-scroll">
            {tasks.map((task) => {
              const user = USERS.find((u) => u.id === task.assigneeId);
              return (
                <div key={task.id}
                  className="flex items-center gap-2 px-4 border-b border-white/[0.04] hover:bg-white/[0.015]"
                  style={{ height: ROW_H }}>
                  {user && (
                    <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px]
                      font-bold text-white flex-shrink-0"
                      style={{ backgroundColor: user.color }}>
                      {user.initials[0]}
                    </div>
                  )}
                  <span className="text-xs text-slate-300 truncate font-medium leading-tight">
                    {task.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Scrollable timeline area ───────────────────────────────────── */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Sticky day headers (synced scroll) */}
          <div ref={headerRef} className="flex-shrink-0 overflow-x-hidden"
            style={{ height: 40 }}>
            <div className="flex bg-[#0f1420] border-b border-white/5" style={{ width: totalW }}>
              {days.map((day) => (
                <div key={day.date}
                  className={`flex-shrink-0 flex flex-col items-center justify-end pb-1.5 border-r border-white/[0.04]
                    ${day.date === todayStr ? 'bg-indigo-500/10' : ''}`}
                  style={{ width: DAY_W }}>
                  <span className={`text-[9px] font-mono leading-none
                    ${day.date === todayStr ? 'text-indigo-400 font-bold' : 'text-slate-600'}`}>
                    {day.label[0]}
                  </span>
                  <span className={`text-[11px] font-mono font-semibold mt-0.5
                    ${day.date === todayStr ? 'text-indigo-300' : 'text-slate-500'}`}>
                    {day.dayNum}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Task rows — scrollable both axes */}
          <div ref={bodyRef}
            className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar custom-scrollbar-x"
            onScroll={onBodyScroll}>
            <div style={{ width: totalW, minHeight: '100%' }}>
              {tasks.map((task) => {
                // Clamp dates to current month
                const taskStart = task.startDate ?? task.dueDate;
                const clampedStart = taskStart < monthStart ? monthStart
                  : taskStart > monthEnd ? null : taskStart;
                const clampedEnd = task.dueDate > monthEnd ? monthEnd
                  : task.dueDate < monthStart ? null : task.dueDate;

                const inMonth = task.dueDate >= monthStart && taskStart <= monthEnd;
                const isSingleDay = !task.startDate;

                let barLeft = 0;
                let barWidth = DAY_W - 6;

                if (inMonth) {
                  const sIdx = clampedStart
                    ? days.findIndex((d) => d.date >= clampedStart)
                    : days.findIndex((d) => d.date >= task.dueDate);
                  const eIdx = clampedEnd
                    ? days.findIndex((d) => d.date >= clampedEnd)
                    : days.length - 1;
                  const si = sIdx < 0 ? 0 : sIdx;
                  const ei = eIdx < 0 ? days.length - 1 : eIdx;
                  barLeft = si * DAY_W + 3;
                  barWidth = isSingleDay
                    ? DAY_W - 6
                    : Math.max(DAY_W - 6, (ei - si + 1) * DAY_W - 6);
                }

                const color = PRIORITY_COLORS[task.priority];

                return (
                  <div key={task.id}
                    className="relative flex items-center border-b border-white/[0.04] group hover:bg-white/[0.01]"
                    style={{ height: ROW_H }}>
                    {/* Grid columns */}
                    {days.map((day, i) => (
                      <div key={day.date}
                        className={`absolute inset-y-0 border-r border-white/[0.03]
                          ${day.date === todayStr ? 'bg-indigo-500/[0.04]' : ''}`}
                        style={{ left: i * DAY_W, width: DAY_W }}
                      />
                    ))}

                    {/* Today marker line */}
                    {todayIdx >= 0 && (
                      <div className="absolute inset-y-0 w-px bg-indigo-500/60 z-20 pointer-events-none"
                        style={{ left: todayIdx * DAY_W + DAY_W / 2 }} />
                    )}

                    {/* Task bar */}
                    {inMonth && (
                      <div
                        className="absolute top-1/2 -translate-y-1/2 rounded-full z-10
                          flex items-center px-2 overflow-hidden
                          hover:brightness-110 transition-all duration-150 cursor-pointer group/bar"
                        style={{
                          left: barLeft,
                          width: barWidth,
                          height: 26,
                          backgroundColor: color,
                          opacity: 0.82,
                        }}
                        title={task.title}
                      >
                        {isSingleDay ? (
                          <span className="w-2 h-2 rounded-full bg-white/70 mx-auto flex-shrink-0" />
                        ) : barWidth > 56 ? (
                          <span className="text-[10px] font-semibold text-white/90 truncate">
                            {task.title}
                          </span>
                        ) : null}
                      </div>
                    )}

                    {/* Collab indicators on hover */}
                    <div className="absolute right-2 z-30 opacity-0 group-hover:opacity-100
                      transition-opacity duration-150">
                      <TaskCollabIndicators taskId={task.id} />
                    </div>
                  </div>
                );
              })}

              {tasks.length === 0 && (
                <div className="flex flex-col items-center justify-center h-48 text-center">
                  <p className="text-slate-500 font-medium text-sm mb-1">No tasks to display</p>
                  <p className="text-slate-700 text-xs">Clear filters to see tasks on the timeline</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
