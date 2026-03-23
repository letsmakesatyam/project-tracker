export function today(): string {
  return new Date().toISOString().split('T')[0];
}

export function diffDays(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const d = new Date(dateStr + 'T00:00:00');
  return Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDate(dateStr: string): string {
  const todayStr = today();
  if (dateStr === todayStr) return 'Due Today';

  const days = diffDays(dateStr);

  // Spec: "overdue by more than 7 days must show number of days overdue, not the date"
  if (days > 7) return `${days} days overdue`;

  // 1–7 days overdue: show the actual date (coloured red via isOverdue)
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
}

export function isOverdue(dateStr: string): boolean {
  return diffDays(dateStr) > 0;
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getCurrentMonthDays(): { date: string; dayNum: number; label: string }[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const days = getDaysInMonth(year, month);
  const result = [];
  for (let d = 1; d <= days; d++) {
    const dateObj = new Date(year, month, d);
    const dateStr = dateObj.toISOString().split('T')[0];
    result.push({
      date: dateStr,
      dayNum: d,
      label: dateObj.toLocaleDateString('en-GB', { weekday: 'short' }),
    });
  }
  return result;
}
