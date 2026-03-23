import React, { useRef, useState, useCallback, useEffect } from 'react';
import { useStore, useFilteredTasks } from '../../store/useStore';
import { KanbanColumn } from './KanbanColumn';
import { Status } from '../../types';

const COLUMNS: Status[] = ['todo', 'in-progress', 'in-review', 'done'];

interface DragState {
  taskId: string;
  currentOverStatus: Status | null;
}

interface TouchGhost {
  el: HTMLElement;
  offsetX: number;
  offsetY: number;
}

export const KanbanView: React.FC = () => {
  const { moveTask, setDragTaskId } = useStore();
  const filteredTasks = useFilteredTasks();

  const dragState = useRef<DragState | null>(null);
  const touchGhost = useRef<TouchGhost | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  const [overStatus, setOverStatus] = useState<Status | null>(null);
  const [ghostStatus, setGhostStatus] = useState<Status | null>(null);
  const [ghostHeight, setGhostHeight] = useState(100);

  // ── Utility: resolve which column status sits under a pointer point ──────
  const getStatusFromPoint = useCallback((x: number, y: number): Status | null => {
    const els = document.elementsFromPoint(x, y);
    for (const el of els) {
      const col = (el as HTMLElement).dataset?.column as Status | undefined;
      if (col) return col;
    }
    return null;
  }, []);

  // ── HTML5 Drag API (desktop) ─────────────────────────────────────────────
  const handleDragStart = useCallback((e: React.DragEvent, taskId: string) => {
    const task = filteredTasks.find((t) => t.id === taskId);
    if (!task) return;

    const target = e.currentTarget as HTMLElement;
    const card = (target.closest('[data-card]') as HTMLElement) ?? target;
    const height = card.clientHeight ?? 100;

    dragState.current = { taskId, currentOverStatus: null };
    setDragTaskId(taskId);
    setGhostStatus(task.status);
    setGhostHeight(height);

    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', taskId);

    // Styled ghost drag image
    const ghost = card.cloneNode(true) as HTMLElement;
    ghost.style.cssText = `
      position:fixed;top:-9999px;left:-9999px;
      width:${card.offsetWidth}px;
      transform:rotate(2deg) scale(1.04);
      opacity:0.92;pointer-events:none;border-radius:12px;
      box-shadow:0 24px 48px rgba(0,0,0,0.6),0 0 0 1px rgba(99,102,241,0.4);
    `;
    document.body.appendChild(ghost);
    e.dataTransfer.setDragImage(ghost, card.offsetWidth / 2, 28);
    requestAnimationFrame(() => {
      if (document.body.contains(ghost)) document.body.removeChild(ghost);
    });
  }, [filteredTasks, setDragTaskId]);

  const handleDragOver = useCallback((e: React.DragEvent, status: Status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragState.current && dragState.current.currentOverStatus !== status) {
      dragState.current.currentOverStatus = status;
      setOverStatus(status);
      setGhostStatus(status);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    const related = e.relatedTarget as HTMLElement | null;
    if (!related || !(e.currentTarget as HTMLElement).contains(related)) {
      setOverStatus(null);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, status: Status) => {
    e.preventDefault();
    if (!dragState.current) return;
    moveTask(dragState.current.taskId, status);
    dragState.current = null;
    setDragTaskId(null);
    setOverStatus(null);
    setGhostStatus(null);
  }, [moveTask, setDragTaskId]);

  const handleDragEnd = useCallback(() => {
    // Dropped outside a valid column → snap back (no moveTask called)
    dragState.current = null;
    setDragTaskId(null);
    setOverStatus(null);
    setGhostStatus(null);
  }, [setDragTaskId]);

  // ── Pointer / Touch (mobile drag) ────────────────────────────────────────
  const handlePointerDown = useCallback((e: React.PointerEvent, taskId: string) => {
    if (e.pointerType === 'mouse') return;
    const task = filteredTasks.find((t) => t.id === taskId);
    if (!task) return;

    const card = ((e.currentTarget as HTMLElement).closest('[data-card]') as HTMLElement)
      ?? (e.currentTarget as HTMLElement);
    const rect = card.getBoundingClientRect();

    dragState.current = { taskId, currentOverStatus: task.status };
    setDragTaskId(taskId);
    setGhostStatus(task.status);
    setGhostHeight(rect.height);

    const ghost = card.cloneNode(true) as HTMLElement;
    ghost.id = 'touch-drag-ghost';
    ghost.style.cssText = `
      position:fixed;width:${rect.width}px;left:${rect.left}px;top:${rect.top}px;
      opacity:0.85;transform:rotate(2deg) scale(1.04);pointer-events:none;z-index:9999;
      border-radius:12px;
      box-shadow:0 24px 48px rgba(0,0,0,0.6),0 0 0 1px rgba(99,102,241,0.4);
    `;
    document.body.appendChild(ghost);
    touchGhost.current = {
      el: ghost,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, [filteredTasks, setDragTaskId]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    if (!touchGhost.current || !dragState.current) return;
    const { el, offsetX, offsetY } = touchGhost.current;
    el.style.left = `${e.clientX - offsetX}px`;
    el.style.top  = `${e.clientY - offsetY}px`;
    el.style.display = 'none';
    const status = getStatusFromPoint(e.clientX, e.clientY);
    el.style.display = '';
    if (status && dragState.current.currentOverStatus !== status) {
      dragState.current.currentOverStatus = status;
      setOverStatus(status);
      setGhostStatus(status);
    }
  }, [getStatusFromPoint]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return;
    if (!dragState.current) return;
    if (touchGhost.current) { touchGhost.current.el.remove(); touchGhost.current = null; }
    const status = getStatusFromPoint(e.clientX, e.clientY);
    if (status && dragState.current) moveTask(dragState.current.taskId, status);
    dragState.current = null;
    setDragTaskId(null);
    setOverStatus(null);
    setGhostStatus(null);
  }, [getStatusFromPoint, moveTask, setDragTaskId]);

  useEffect(() => {
    return () => { document.getElementById('touch-drag-ghost')?.remove(); };
  }, []);

  const tasksByStatus = COLUMNS.reduce((acc, col) => {
    acc[col] = filteredTasks.filter((t) => t.status === col);
    return acc;
  }, {} as Record<Status, typeof filteredTasks>);

  return (
    <div
      ref={boardRef}
      className="flex gap-4 px-6 py-5 h-full w-full"
      style={{ overflowX: 'auto' }}
      onDragEnd={handleDragEnd}
    >
      {COLUMNS.map((status) => (
        <KanbanColumn
          key={status}
          status={status}
          tasks={tasksByStatus[status]}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          isDragOver={overStatus === status}
          ghostHeight={ghostHeight}
          showGhost={ghostStatus === status}
        />
      ))}
    </div>
  );
};
