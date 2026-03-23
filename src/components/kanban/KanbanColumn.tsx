import React from 'react';
import { Task, Status } from '../../types';
import { TaskCard } from './TaskCard';
import { STATUS_LABELS, STATUS_COLORS } from '../../utils/priorityUtils';

interface Props {
  status: Status;
  tasks: Task[];
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onDragOver: (e: React.DragEvent, status: Status) => void;
  onDragLeave: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent, status: Status) => void;
  onPointerDown: (e: React.PointerEvent, taskId: string) => void;
  onPointerMove: (e: React.PointerEvent) => void;
  onPointerUp: (e: React.PointerEvent) => void;
  isDragOver: boolean;
  ghostHeight: number;
  showGhost: boolean;
}

export const KanbanColumn: React.FC<Props> = ({
  status, tasks,
  onDragStart, onDragOver, onDragLeave, onDrop,
  onPointerDown, onPointerMove, onPointerUp,
  isDragOver, ghostHeight, showGhost,
}) => {
  const color = STATUS_COLORS[status];

  return (
    <div
      data-column={status}
      className={`flex flex-col flex-1 rounded-2xl transition-all duration-200 min-w-[240px] max-w-[380px] ${
        isDragOver
          ? 'bg-indigo-500/[0.07] ring-1 ring-indigo-500/30'
          : 'bg-white/[0.025]'
      }`}
      onDragOver={(e) => onDragOver(e, status)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop(e, status)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-4 py-3 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
          <span className="text-sm font-semibold text-slate-200">{STATUS_LABELS[status]}</span>
        </div>
        <span
          className="text-xs font-mono font-bold px-2 py-0.5 rounded-full"
          style={{ backgroundColor: `${color}20`, color }}
        >
          {tasks.length}
        </span>
      </div>

      {/* Scrollable card list */}
      <div
        className="flex-1 overflow-y-auto px-3 pb-3 space-y-2.5 custom-scrollbar"
        style={{ minHeight: 120, maxHeight: 'calc(100vh - 220px)' }}
      >
        {/* Drop ghost placeholder */}
        {showGhost && (
          <div
            className="rounded-xl border-2 border-dashed border-indigo-500/50 bg-indigo-500/[0.04] flex-shrink-0 transition-all duration-150"
            style={{ height: ghostHeight }}
          />
        )}

        {/* Styled empty state */}
        {tasks.length === 0 && !showGhost && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <div className="w-9 h-9 rounded-xl bg-white/5 flex items-center justify-center mb-2.5">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6" stroke="#475569" strokeWidth="1.5" />
                <path d="M8 5v3M8 10v.5" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <p className="text-xs text-slate-600 font-semibold">No tasks</p>
            <p className="text-[10px] text-slate-700 mt-0.5">Drop a card here</p>
          </div>
        )}

        {/* Task cards */}
        {tasks.map((task) => (
          <div key={task.id} data-card>
            <TaskCard
              task={task}
              onDragStart={onDragStart}
              onPointerDown={(e) => onPointerDown(e, task.id)}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
