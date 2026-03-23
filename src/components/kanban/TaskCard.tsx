import React from 'react';
import { Task } from '../../types';
import { useStore } from '../../store/useStore';
import { USERS } from '../../utils/seedData';
import { Avatar } from '../ui/Avatar';
import { PriorityBadge } from '../ui/PriorityBadge';
import { DateLabel } from '../ui/DateLabel';
import { TaskCollabIndicators } from '../ui/CollabAvatars';

interface Props {
  task: Task;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
  onPointerDown?: (e: React.PointerEvent) => void;
}

export const TaskCard: React.FC<Props> = ({ task, onDragStart, onPointerDown }) => {
  const user = USERS.find((u) => u.id === task.assigneeId);
  const isDragging = useStore((s) => s.dragTaskId === task.id);

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      onPointerDown={onPointerDown}
      className={`group relative bg-[#1a2035] border border-white/[0.07] rounded-xl p-3.5
        cursor-grab active:cursor-grabbing select-none touch-none
        transition-all duration-150
        hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-900/20
        hover:-translate-y-0.5
        ${isDragging ? 'opacity-20 scale-95 pointer-events-none' : ''}
      `}
    >
      {/* Collab indicators — floats above top-right corner */}
      <div className="absolute -top-2 -right-1 z-10">
        <TaskCollabIndicators taskId={task.id} />
      </div>

      {/* Priority badge + due date */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <PriorityBadge priority={task.priority} />
        <DateLabel dueDate={task.dueDate} />
      </div>

      {/* Task title */}
      <p className="text-sm font-medium text-slate-100 leading-snug mb-3 line-clamp-2 pr-1">
        {task.title}
      </p>

      {/* Assignee avatar + task ID */}
      <div className="flex items-center justify-between">
        {user ? <Avatar user={user} size="sm" /> : <span />}
        <span className="text-[10px] font-mono text-slate-700 group-hover:text-slate-600 transition-colors">
          #{task.id.replace('task-', '')}
        </span>
      </div>
    </div>
  );
};
