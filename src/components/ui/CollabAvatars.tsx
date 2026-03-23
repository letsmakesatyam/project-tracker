import React from 'react';
import { useStore } from '../../store/useStore';
import { Avatar } from './Avatar';

export const CollabBar: React.FC = () => {
  const collabUsers = useStore((s) => s.collabUsers);
  const active = collabUsers.filter((c) => c.taskId !== null);

  return (
    <div className="flex items-center gap-3">
      <div className="flex -space-x-2">
        {active.slice(0, 4).map((c) => (
          <Avatar key={c.user.id} user={c.user} size="sm" pulse className="ring-2 ring-[#0a0d14]" />
        ))}
      </div>
      <span className="text-xs text-slate-400">
        <span className="text-white font-semibold">{active.length}</span>{' '}
        {active.length === 1 ? 'person' : 'people'} viewing this board
      </span>
    </div>
  );
};

interface TaskCollabProps { taskId: string }

export const TaskCollabIndicators: React.FC<TaskCollabProps> = ({ taskId }) => {
  const collabUsers = useStore((s) => s.collabUsers);
  const here = collabUsers.filter((c) => c.taskId === taskId);
  if (here.length === 0) return null;

  const visible = here.slice(0, 2);
  const overflow = here.length - 2;

  return (
    <div className="flex -space-x-1.5 items-center">
      {visible.map((c) => (
        <div key={c.user.id} className="animate-fade-in">
          <Avatar user={c.user} size="sm" pulse={c.isEditing} className="ring-2 ring-[#1a2035]" />
        </div>
      ))}
      {overflow > 0 && (
        <div className="w-6 h-6 rounded-full bg-slate-700 text-[10px] font-bold text-slate-300 flex items-center justify-center ring-2 ring-[#1a2035]">
          +{overflow}
        </div>
      )}
    </div>
  );
};
