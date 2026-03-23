import { FilterState, Status, Priority } from '../types';

export function filtersToParams(filters: FilterState): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.status.length) params.set('status', filters.status.join(','));
  if (filters.priority.length) params.set('priority', filters.priority.join(','));
  if (filters.assignee.length) params.set('assignee', filters.assignee.join(','));
  if (filters.dueDateFrom) params.set('from', filters.dueDateFrom);
  if (filters.dueDateTo) params.set('to', filters.dueDateTo);
  return params;
}

export function paramsToFilters(params: URLSearchParams): FilterState {
  const statusRaw = params.get('status');
  const priorityRaw = params.get('priority');
  const assigneeRaw = params.get('assignee');
  return {
    status: statusRaw ? (statusRaw.split(',') as Status[]) : [],
    priority: priorityRaw ? (priorityRaw.split(',') as Priority[]) : [],
    assignee: assigneeRaw ? assigneeRaw.split(',') : [],
    dueDateFrom: params.get('from') ?? '',
    dueDateTo: params.get('to') ?? '',
  };
}

export function hasActiveFilters(filters: FilterState): boolean {
  return (
    filters.status.length > 0 ||
    filters.priority.length > 0 ||
    filters.assignee.length > 0 ||
    !!filters.dueDateFrom ||
    !!filters.dueDateTo
  );
}

export function emptyFilters(): FilterState {
  return { status: [], priority: [], assignee: [], dueDateFrom: '', dueDateTo: '' };
}
