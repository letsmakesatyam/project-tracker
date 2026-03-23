import { useEffect } from 'react';
import { useStore } from './store/useStore';
import { Header } from './components/layout/Header';
import { FilterBar } from './components/filters/FilterBar';
import { KanbanView } from './components/kanban/KanbanView';
import { ListView } from './components/list/ListView';
import { TimelineView } from './components/timeline/TimelineView';
import { useCollabSimulation } from './hooks/useCollabSimulation';

export default function App() {
  const view = useStore((s) => s.view);
  const initFromUrl = useStore((s) => s.initFromUrl);

  // Start simulated collaboration
  useCollabSimulation();

  // Restore filter state from URL on load and on back/forward navigation
  useEffect(() => {
    initFromUrl();
    const handler = () => initFromUrl();
    window.addEventListener('popstate', handler);
    return () => window.removeEventListener('popstate', handler);
  }, [initFromUrl]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#0a0d14]">
      <Header />
      <FilterBar />
      <main className="flex-1 overflow-hidden min-h-0">
        {view === 'kanban'   && <KanbanView />}
        {view === 'list'     && <ListView />}
        {view === 'timeline' && <TimelineView />}
      </main>
    </div>
  );
}
