'use client';

import { ClipboardList } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { KanbanColumn } from './KanbanColumn';
import { selectFilteredTasks, useTaskStore } from '@/stores/task-store';
import { taskStatuses, type Task, type TaskStatus } from '@/types/task';

type KanbanBoardProps = {
  onCreate: (status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export function KanbanBoard({ onCreate, onEdit, onDelete }: KanbanBoardProps) {
  const tasks = useTaskStore(useShallow(selectFilteredTasks));
  const hasActiveFilters = useTaskStore((state) => Boolean(
    state.search || state.statusFilter !== 'ALL' || state.assigneeFilter !== 'ALL',
  ));
  const noMatchingTasks = hasActiveFilters && tasks.length === 0;

  return (
    <div className="board-wrap" id="board">
      <div className="board-summary">
        <div><span className="board-summary-title">Vue d’ensemble</span><span className="board-summary-dot">·</span><span className="board-summary-subtitle">{tasks.length} tâche{tasks.length > 1 ? 's' : ''} affichée{tasks.length > 1 ? 's' : ''}</span></div>
        <span className="board-updated">Dernière mise à jour <strong>à l’instant</strong></span>
      </div>
      {noMatchingTasks ? (
        <div className="board-empty"><span className="board-empty-icon"><ClipboardList size={22} /></span><h2>Aucun résultat</h2><p>Essayez de modifier vos filtres ou votre recherche.</p></div>
      ) : (
        <div className="kanban-board">
          {taskStatuses.map((status) => (
            <KanbanColumn
              key={status}
              status={status}
              tasks={tasks.filter((task) => task.status === status)}
              onCreate={onCreate}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
