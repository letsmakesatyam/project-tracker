import React from 'react';
import { useStore } from '../../store/useStore';
import { FilterState, Priority, Status } from '../../types';
import { USERS } from '../../utils/seedData';
import { hasActiveFilters } from '../../utils/urlState';

const STATUSES: { value: Status; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'in-review', label: 'In Review' },
  { value: 'done', label: 'Done' },
];

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

function Chip({
  label, active, onClick,
}: { label: React.ReactNode; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-150 ${
        active
          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-900/40'
          : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
      }`}
    >
      {label}
    </button>
  );
}

function Divider() {
  return <div className="w-px h-4 bg-white/10 flex-shrink-0" />;
}

export const FilterBar: React.FC = () => {
  const { filters, setFilters, clearFilters } = useStore();
  const active = hasActiveFilters(filters);

  const patch = (p: Partial<FilterState>) => setFilters({ ...filters, ...p });

  const toggleStatus = (v: Status) => {
    const s = filters.status.includes(v)
      ? filters.status.filter((x) => x !== v)
      : [...filters.status, v];
    patch({ status: s });
  };

  const togglePriority = (v: Priority) => {
    const p = filters.priority.includes(v)
      ? filters.priority.filter((x) => x !== v)
      : [...filters.priority, v];
    patch({ priority: p });
  };

  const toggleAssignee = (id: string) => {
    const a = filters.assignee.includes(id)
      ? filters.assignee.filter((x) => x !== id)
      : [...filters.assignee, id];
    patch({ assignee: a });
  };

  return (
    <div className="bg-[#0d1119] border-b border-white/[0.06] px-6 py-2.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">

        {/* Status */}
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">Status</span>
        {STATUSES.map((s) => (
          <Chip key={s.value} label={s.label}
            active={filters.status.includes(s.value)}
            onClick={() => toggleStatus(s.value)} />
        ))}

        <Divider />

        {/* Priority */}
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">Priority</span>
        {PRIORITIES.map((p) => (
          <Chip key={p.value} label={p.label}
            active={filters.priority.includes(p.value)}
            onClick={() => togglePriority(p.value)} />
        ))}

        <Divider />

        {/* Assignee */}
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">Assignee</span>
        {USERS.map((u) => (
          <Chip
            key={u.id}
            active={filters.assignee.includes(u.id)}
            onClick={() => toggleAssignee(u.id)}
            label={
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded-full flex items-center justify-center
                  text-[8px] font-bold text-white"
                  style={{ backgroundColor: u.color }}>
                  {u.initials[0]}
                </span>
                {u.name.split(' ')[0]}
              </span>
            }
          />
        ))}

        <Divider />

        {/* Date range */}
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">Due</span>
        <input
          type="date"
          value={filters.dueDateFrom}
          onChange={(e) => patch({ dueDateFrom: e.target.value })}
          className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-slate-300
            focus:outline-none focus:border-indigo-500 transition-colors [color-scheme:dark]"
          placeholder="From"
        />
        <span className="text-slate-700 text-xs">–</span>
        <input
          type="date"
          value={filters.dueDateTo}
          onChange={(e) => patch({ dueDateTo: e.target.value })}
          className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs text-slate-300
            focus:outline-none focus:border-indigo-500 transition-colors [color-scheme:dark]"
          placeholder="To"
        />

        {/* Clear filters — only shown when active */}
        {active && (
          <button
            onClick={clearFilters}
            className="ml-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
              text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-red-500/20
              transition-all duration-150"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
};
