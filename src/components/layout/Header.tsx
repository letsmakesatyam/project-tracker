import React from 'react';
import { useStore } from '../../store/useStore';
import { CollabBar } from '../ui/CollabAvatars';
import { ViewMode } from '../../types';

const VIEWS: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
  {
    id: 'kanban',
    label: 'Board',
    icon: (
      <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
        <rect x="0.5" y="0.5" width="4" height="4" rx="0.75" fill="currentColor" />
        <rect x="6.5" y="0.5" width="6" height="4" rx="0.75" fill="currentColor" opacity="0.6" />
        <rect x="0.5" y="6.5" width="6" height="6" rx="0.75" fill="currentColor" opacity="0.6" />
        <rect x="8.5" y="6.5" width="4" height="6" rx="0.75" fill="currentColor" opacity="0.3" />
      </svg>
    ),
  },
  {
    id: 'list',
    label: 'List',
    icon: (
      <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
        <path d="M1 2.5h11M1 6.5h11M1 10.5h11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'timeline',
    label: 'Timeline',
    icon: (
      <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
        <path d="M1 6.5h11M3.5 3.5l-2.5 3 2.5 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="4" y="4" width="4" height="5" rx="1" fill="currentColor" opacity="0.4" />
        <rect x="7" y="5" width="5" height="3" rx="1" fill="currentColor" opacity="0.7" />
      </svg>
    ),
  },
];

export const Header: React.FC = () => {
  const { view, setView } = useStore();

  return (
    <header className="flex-shrink-0 bg-[#0a0d14] border-b border-white/[0.06] z-40">
      <div className="flex items-center justify-between px-6 h-14 gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600
            flex items-center justify-center shadow-lg shadow-indigo-900/30">
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              <rect x="1" y="1" width="4.5" height="4.5" rx="1" fill="white" />
              <rect x="7.5" y="1" width="4.5" height="4.5" rx="1" fill="white" opacity="0.55" />
              <rect x="1" y="7.5" width="4.5" height="4.5" rx="1" fill="white" opacity="0.55" />
              <rect x="7.5" y="7.5" width="4.5" height="4.5" rx="1" fill="white" opacity="0.25" />
            </svg>
          </div>
          <span className="font-display font-700 text-white text-[15px] tracking-tight">
            Velozity
          </span>
          <span className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full
            bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-mono font-medium text-indigo-400">
            Project Tracker
          </span>
        </div>

        {/* View switcher */}
        <nav className="flex items-center bg-white/[0.04] rounded-xl p-1 gap-0.5 border border-white/5">
          {VIEWS.map((v) => (
            <button
              key={v.id}
              onClick={() => setView(v.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                transition-all duration-150 ${
                  view === v.id
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-900/50'
                    : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
                }`}
            >
              <span className={view === v.id ? 'text-white' : 'text-current'}>{v.icon}</span>
              {v.label}
            </button>
          ))}
        </nav>

        {/* Collab bar */}
        <div className="flex-shrink-0">
          <CollabBar />
        </div>
      </div>
    </header>
  );
};
