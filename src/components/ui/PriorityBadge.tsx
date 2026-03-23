import React from 'react';
import { Priority } from '../../types';
import { PRIORITY_BG } from '../../utils/priorityUtils';

interface Props { priority: Priority }

export const PriorityBadge: React.FC<Props> = ({ priority }) => (
  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider font-mono ${PRIORITY_BG[priority]}`}>
    {priority}
  </span>
);
