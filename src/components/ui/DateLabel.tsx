import React from 'react';
import { formatDate, isOverdue, today } from '../../utils/dateUtils';

interface Props { dueDate: string }

export const DateLabel: React.FC<Props> = ({ dueDate }) => {
  const label = formatDate(dueDate);
  const overdue = isOverdue(dueDate);
  const isToday = dueDate === today();

  return (
    <span
      className={`text-xs font-mono font-medium ${
        isToday
          ? 'text-amber-400'
          : overdue
          ? 'text-red-400'
          : 'text-slate-400'
      }`}
    >
      {label}
    </span>
  );
};
