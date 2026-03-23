import { Task, User, Priority, Status } from '../types';

export const USERS: User[] = [
  { id: 'u1', name: 'Arjun Mehta', color: '#6366f1', initials: 'AM' },
  { id: 'u2', name: 'Priya Sharma', color: '#f43f5e', initials: 'PS' },
  { id: 'u3', name: 'Rahul Nair', color: '#10b981', initials: 'RN' },
  { id: 'u4', name: 'Kavya Reddy', color: '#f59e0b', initials: 'KR' },
  { id: 'u5', name: 'Dev Patel', color: '#3b82f6', initials: 'DP' },
  { id: 'u6', name: 'Sneha Iyer', color: '#8b5cf6', initials: 'SI' },
];

const PRIORITIES: Priority[] = ['critical', 'high', 'medium', 'low'];
const STATUSES: Status[] = ['todo', 'in-progress', 'in-review', 'done'];

const TASK_TITLES = [
  'Implement authentication flow', 'Design landing page mockup', 'Fix payment gateway bug',
  'Write unit tests for API', 'Refactor database schema', 'Set up CI/CD pipeline',
  'Create onboarding wizard', 'Optimize image loading', 'Update API documentation',
  'Implement search functionality', 'Build notification system', 'Fix memory leak in service',
  'Add dark mode support', 'Migrate to TypeScript', 'Set up monitoring alerts',
  'Build CSV export feature', 'Implement rate limiting', 'Design email templates',
  'Add multi-language support', 'Audit security vulnerabilities', 'Build admin dashboard',
  'Implement file upload', 'Create data visualization charts', 'Fix CORS issues',
  'Add automated backups', 'Integrate third-party analytics', 'Implement caching layer',
  'Build user profile page', 'Set up error tracking', 'Create mobile responsive layout',
  'Implement OAuth login', 'Build reporting module', 'Fix timezone handling',
  'Add webhook support', 'Implement soft delete', 'Create API rate limiter',
  'Build filter and sort UI', 'Implement pagination', 'Add audit log',
  'Create permissions system', 'Fix performance bottleneck', 'Add keyboard shortcuts',
  'Implement drag and drop', 'Build kanban board', 'Create timeline view',
  'Add real-time updates', 'Implement undo/redo', 'Build comment system',
  'Add attachment support', 'Create activity feed',
];

function randomBetween(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function addDays(date: Date, days: number): string {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

export function generateTasks(count: number = 500): Task[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tasks: Task[] = [];

  for (let i = 0; i < count; i++) {
    const hasStartDate = Math.random() > 0.15; // 15% no start date
    const dueDelta = randomBetween(-20, 45); // some overdue
    const dueDate = addDays(today, dueDelta);
    const startDelta = hasStartDate ? randomBetween(-30, dueDelta - 1) : null;
    const startDate = startDelta !== null ? addDays(today, startDelta) : null;

    const titleBase = TASK_TITLES[i % TASK_TITLES.length];
    const suffix = i >= TASK_TITLES.length ? ` #${Math.floor(i / TASK_TITLES.length) + 1}` : '';

    tasks.push({
      id: `task-${i + 1}`,
      title: titleBase + suffix,
      assigneeId: USERS[randomBetween(0, USERS.length - 1)].id,
      priority: PRIORITIES[randomBetween(0, PRIORITIES.length - 1)],
      status: STATUSES[randomBetween(0, STATUSES.length - 1)],
      startDate,
      dueDate,
    });
  }

  return tasks;
}
