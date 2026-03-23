import { create } from 'zustand';
import { Task, FilterState, SortState, ViewMode, CollabUser, Status } from '../types';
import { generateTasks } from '../utils/seedData';
import { paramsToFilters, filtersToParams, emptyFilters } from '../utils/urlState';

interface AppState {
  tasks: Task[];
  view: ViewMode;
  filters: FilterState;
  sort: SortState;
  collabUsers: CollabUser[];
  dragTaskId: string | null;

  setView: (v: ViewMode) => void;
  setFilters: (f: FilterState) => void;
  clearFilters: () => void;
  setSort: (s: SortState) => void;
  updateTaskStatus: (taskId: string, status: Status) => void;
  moveTask: (taskId: string, newStatus: Status) => void;
  setDragTaskId: (id: string | null) => void;
  setCollabUsers: (users: CollabUser[]) => void;
  initFromUrl: () => void;
  syncToUrl: (filters: FilterState) => void;
}

const initialTasks = generateTasks(500);

export const useStore = create<AppState>((set, get) => ({
  tasks: initialTasks,
  view: 'kanban',
  filters: paramsToFilters(new URLSearchParams(window.location.search)),
  sort: { field: 'dueDate', direction: 'asc' },
  collabUsers: [],
  dragTaskId: null,

  setView: (view) => set({ view }),

  setFilters: (filters) => {
    set({ filters });
    get().syncToUrl(filters);
  },

  clearFilters: () => {
    const empty = emptyFilters();
    set({ filters: empty });
    get().syncToUrl(empty);
  },

  setSort: (sort) => set({ sort }),

  updateTaskStatus: (taskId, status) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
    })),

  moveTask: (taskId, newStatus) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)),
    })),

  setDragTaskId: (dragTaskId) => set({ dragTaskId }),

  setCollabUsers: (collabUsers) => set({ collabUsers }),

  initFromUrl: () => {
    const params = new URLSearchParams(window.location.search);
    const filters = paramsToFilters(params);
    set({ filters });
  },

  syncToUrl: (filters) => {
    const params = filtersToParams(filters);
    const newUrl = params.toString()
      ? `${window.location.pathname}?${params.toString()}`
      : window.location.pathname;
    window.history.replaceState({}, '', newUrl);
  },
}));

export function useFilteredTasks() {
  const tasks = useStore((s) => s.tasks);
  const filters = useStore((s) => s.filters);
  return tasks.filter((task) => {
    if (filters.status.length && !filters.status.includes(task.status)) return false;
    if (filters.priority.length && !filters.priority.includes(task.priority)) return false;
    if (filters.assignee.length && !filters.assignee.includes(task.assigneeId)) return false;
    if (filters.dueDateFrom && task.dueDate < filters.dueDateFrom) return false;
    if (filters.dueDateTo && task.dueDate > filters.dueDateTo) return false;
    return true;
  });
}
