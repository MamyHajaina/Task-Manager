import { ArrowLeft, ArrowRight, CalendarDays, GripVertical, Pencil, Trash2 } from 'lucide-react';
import { useDraggable } from '@dnd-kit/core';
import { Avatar } from '@/components/layout/Avatar';
import { useTaskStore } from '@/stores/task-store';
import { priorityLabels, statusLabels, taskStatuses, type Task, type TaskStatus } from '@/types/task';

type TaskCardProps = {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onMove: (task: Task, status: TaskStatus) => void;
};

export function TaskCard({ task, onEdit, onDelete, onMove }: TaskCardProps) {
  const assignee = useTaskStore((state) => state.users.find((user) => user.id === task.assigneeId));
  const isMoving = useTaskStore((state) => state.pendingStatusIds.includes(task.id));
  const statusIndex = taskStatuses.indexOf(task.status);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id, disabled: isMoving, data: { status: task.status } });
  const dragStyle = transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 2 } : undefined;

  return (
    <article ref={setNodeRef} style={dragStyle} className={`task-card${isDragging ? ' task-card-dragging' : ''}`}>
      <div className="task-card-topline">
        <button type="button" className="task-drag-handle" aria-label={`Glisser ${task.title}`} title="Glisser pour changer de colonne" {...listeners} {...attributes}><GripVertical size={15} /></button>
        <span className={`priority-pill priority-${task.priority.toLowerCase()}`}><i />{priorityLabels[task.priority]}</span>
        <div className="card-actions">
          <button type="button" aria-label={`Modifier ${task.title}`} title="Modifier" onClick={() => onEdit(task)}><Pencil size={14} /></button>
          <button type="button" aria-label={`Supprimer ${task.title}`} title="Supprimer" className="delete-action" onClick={() => onDelete(task)}><Trash2 size={14} /></button>
        </div>
      </div>
      <button type="button" className="task-title-button" onClick={() => onEdit(task)}>
        <h3>{task.title}</h3>
      </button>
      {task.description && <p className="task-description">{task.description}</p>}
      <div className="task-card-footer">
        <div className="task-assignee">
          {assignee ? <><Avatar user={assignee} size="small" /><span>{assignee.name.split(' ')[0]}</span></> : <><span className="unassigned-avatar">?</span><span>Non assignée</span></>}
        </div>
        <span className="task-date" title={statusLabels[task.status]}><CalendarDays size={13} />{formatDate(task.createdAt)}</span>
      </div>
      <div className="task-status-actions" aria-label={`Déplacer ${task.title}`}>
        <button type="button" aria-label={`Déplacer ${task.title} vers le statut précédent`} title="Statut précédent" disabled={isMoving || statusIndex === 0} onClick={() => onMove(task, taskStatuses[statusIndex - 1]!)}><ArrowLeft size={15} /></button>
        <span>{statusLabels[task.status]}</span>
        <button type="button" aria-label={`Déplacer ${task.title} vers le statut suivant`} title="Statut suivant" disabled={isMoving || statusIndex === taskStatuses.length - 1} onClick={() => onMove(task, taskStatuses[statusIndex + 1]!)}><ArrowRight size={15} /></button>
      </div>
    </article>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(new Date(value));
}
