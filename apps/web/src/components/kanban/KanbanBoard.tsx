'use client';

import { ClipboardList, RefreshCw } from 'lucide-react';
import { closestCorners, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { useShallow } from 'zustand/react/shallow';
import { KanbanColumn } from './KanbanColumn';
import { selectFilteredTasks, useTaskStore } from '@/stores/task-store';
import { taskStatuses, type Task, type TaskStatus } from '@/types/task';

type KanbanBoardProps = {
  onCreate: (status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onMove: (task: Task, status: TaskStatus) => void;
};

export function KanbanBoard({ onCreate, onEdit, onDelete, onMove }: KanbanBoardProps) {
  const tasks = useTaskStore(useShallow(selectFilteredTasks));
  const isLoading = useTaskStore((state) => state.isLoading);
  const error = useTaskStore((state) => state.error);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }), useSensor(KeyboardSensor));
  const hasActiveFilters = useTaskStore((state) => Boolean(
    state.search || state.priorityFilter !== 'ALL' || state.assigneeFilter !== 'ALL',
  ));
  const noMatchingTasks = hasActiveFilters && tasks.length === 0;
  const showInitialLoading = isLoading && tasks.length === 0;
  const showInitialError = Boolean(error) && tasks.length === 0 && !isLoading;

  function handleDragEnd(event: DragEndEvent) {
    if (!event.over) return;
    const task = tasks.find((item) => item.id === Number(event.active.id));
    const status = String(event.over.id);
    if (task && task.status !== status && taskStatuses.includes(status as TaskStatus)) onMove(task, status as TaskStatus);
  }

  return (
    <div className="board-wrap" id="board">
      <div className="board-summary">
        <div><span className="board-summary-title">Vue d’ensemble</span><span className="board-summary-dot">·</span><span className="board-summary-subtitle">{tasks.length} tâche{tasks.length > 1 ? 's' : ''} affichée{tasks.length > 1 ? 's' : ''}</span></div>
        <span className="board-updated">Dernière mise à jour <strong>à l’instant</strong></span>
      </div>
      {showInitialLoading ? (
        <div className="board-empty" role="status"><span className="board-empty-icon"><RefreshCw size={21} className="animate-spin" /></span><h2>Chargement des tâches</h2><p>Récupération des tâches et des utilisateurs…</p></div>
      ) : showInitialError ? (
        <div className="board-empty" role="alert"><span className="board-empty-icon"><ClipboardList size={22} /></span><h2>Connexion à l’API impossible</h2><p>{error}</p><button type="button" className="primary-button" onClick={() => { void fetchTasks().catch(() => undefined); }}>Réessayer</button></div>
      ) : noMatchingTasks ? (
        <div className="board-empty"><span className="board-empty-icon"><ClipboardList size={22} /></span><h2>Aucun résultat</h2><p>Essayez de modifier vos filtres ou votre recherche.</p></div>
      ) : tasks.length === 0 ? (
        <div className="board-empty"><span className="board-empty-icon"><ClipboardList size={22} /></span><h2>Aucune tâche pour le moment</h2><p>Créez une tâche pour commencer à organiser votre projet.</p><button type="button" className="primary-button" onClick={() => onCreate('TODO')}>Créer une tâche</button></div>
      ) : (
        <DndContext id="task-board" sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
        <div className="kanban-board">
          {taskStatuses.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={tasks.filter((task) => task.status === status)}
              onCreate={onCreate}
              onEdit={onEdit}
              onDelete={onDelete}
              onMove={onMove}
            />
          ))}
        </div>
        </DndContext>
      )}
    </div>
  );
}
