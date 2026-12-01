import { CalendarDays, Pencil, Trash2 } from 'lucide-react';
import { Avatar } from '@/components/layout/Avatar';
import { useTaskStore } from '@/stores/task-store';
import { priorityLabels, statusLabels, type Task } from '@/types/task';

type TaskCardProps = {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const assignee = useTaskStore((state) => state.users.find((user) => user.id === task.assigneeId));

  return (
    <article className="task-card">
      <div className="task-card-topline">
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
    </article>
  );
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(new Date(value));
}
