import { useEffect, useRef } from 'react';
import { useStore, useFilteredTasks } from '../store/useStore';
import { USERS } from '../utils/seedData';
import { CollabUser } from '../types';

// Use 4 simulated collaborators (different from current user)
const COLLAB_USERS = USERS.slice(0, 4);

export function useCollabSimulation() {
  const setCollabUsers = useStore((s) => s.setCollabUsers);
  const tasks = useFilteredTasks();
  // Keep a stable ref to tasks so the interval doesn't need to restart
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  useEffect(() => {
    const pick = (): string | null => {
      const t = tasksRef.current;
      if (t.length === 0) return null;
      // Bias toward the first 60 tasks so indicators are visible without scrolling
      const pool = t.slice(0, Math.min(t.length, 60));
      return pool[Math.floor(Math.random() * pool.length)].id;
    };

    const makeUsers = (): CollabUser[] =>
      COLLAB_USERS.map((u) => ({
        user: u,
        taskId: pick(),
        isEditing: Math.random() > 0.55,
      }));

    setCollabUsers(makeUsers());

    const interval = setInterval(() => {
      setCollabUsers(makeUsers());
    }, 3500);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setCollabUsers]);
}
