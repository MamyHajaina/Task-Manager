import { Plus } from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';
import { TaskCard } from './TaskCard';
import { statusLabels, type Task, type TaskStatus } from '@/types/task';

type KanbanColumnProps = {
  status: TaskStatus;
  tasks: Task[];
  onCreate: (status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onMove: (task: Task, status: TaskStatus) => void;
};

const statusDescriptions: Record<TaskStatus, string> = {
  TODO: 'Prêtes à démarrer',
  IN_PROGRESS: 'En cours de réalisation',
  DONE: 'Bravo, c’est terminé',
};

export function KanbanColumn({ status, tasks, onCreate, onEdit, onDelete, onMove }: KanbanColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id: status });
  return (
    <section ref={setNodeRef} className={`kanban-column column-${status.toLowerCase()}${isOver ? ' column-drag-over' : ''}`} aria-labelledby={`column-${status}`}>
      <div className="column-heading">
        <div className="column-title-row">
          <span className="status-indicator" />
          <h2 id={`column-${status}`}>{statusLabels[status]}</h2>
          <span className="column-count">{tasks.length}</span>
          <button type="button" className="column-add" aria-label={`Ajouter une tâche ${statusLabels[status].toLowerCase()}`} onClick={() => onCreate(status)}><Plus size={17} /></button>
        </div>
        <p>{statusDescriptions[status]}</p>
      </div>
      <div className="column-task-list">
        {tasks.length > 0 ? tasks.map((task) => <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} onMove={onMove} />) : (
          <div className="column-empty"><span className="empty-mark"><Plus size={16} /></span><span>Aucune tâche pour le moment</span></div>
        )}
        <button type="button" className="add-task-button" onClick={() => onCreate(status)}><Plus size={16} /> Ajouter une tâche</button>
      </div>
    </section>
  );
}
