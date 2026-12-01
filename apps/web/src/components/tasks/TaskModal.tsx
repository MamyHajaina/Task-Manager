'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { useTaskStore } from '@/stores/task-store';
import { priorityLabels, statusLabels, taskPriorities, taskStatuses, type Task, type TaskPriority, type TaskStatus } from '@/types/task';

type TaskModalProps = {
  open: boolean;
  task: Task | null;
  initialStatus: TaskStatus;
  onClose: () => void;
  onSave: (task: Omit<Task, 'id' | 'createdAt'>, id?: number) => void;
};

export function TaskModal({ open, task, initialStatus, onClose, onSave }: TaskModalProps) {
  if (!open) return null;
  return (
    <TaskModalForm
      key={task?.id ?? `new-${initialStatus}`}
      task={task}
      initialStatus={initialStatus}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

type TaskModalFormProps = Omit<TaskModalProps, 'open'>;

function TaskModalForm({ task, initialStatus, onClose, onSave }: TaskModalFormProps) {
  const users = useTaskStore((state) => state.users);
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? initialStatus);
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'MEDIUM');
  const [assigneeId, setAssigneeId] = useState<number | null>(task?.assigneeId ?? null);
  const [error, setError] = useState('');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Le titre de la tâche est obligatoire.');
      return;
    }
    onSave({ title: cleanTitle, description: description.trim(), status, priority, assigneeId }, task?.id);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title">
        <div className="modal-header">
          <div><span className="modal-kicker">GESTION DE TÂCHE</span><h2 id="task-modal-title">{task ? 'Modifier la tâche' : 'Nouvelle tâche'}</h2><p>Complétez les informations ci-dessous pour continuer.</p></div>
          <button type="button" className="modal-close" aria-label="Fermer" onClick={onClose}><X size={19} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="form-field"><span>Titre <i>*</i></span><input autoFocus value={title} onChange={(event) => { setTitle(event.target.value); setError(''); }} placeholder="Ex. Préparer la présentation" maxLength={200} aria-invalid={Boolean(error)} /><small>{error || 'Donnez un nom clair et concis à votre tâche.'}</small></label>
          <label className="form-field"><span>Description <em>Facultatif</em></span><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Ajoutez quelques détails utiles..." rows={3} maxLength={5000} /></label>
          <div className="form-grid">
            <label className="form-field"><span>Priorité</span><span className="form-select"><select value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)}>{taskPriorities.map((value) => <option value={value} key={value}>{priorityLabels[value]}</option>)}</select><ChevronDown size={15} /></span></label>
            <label className="form-field"><span>Statut</span><span className="form-select"><select value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)}>{taskStatuses.map((value) => <option value={value} key={value}>{statusLabels[value]}</option>)}</select><ChevronDown size={15} /></span></label>
          </div>
          <label className="form-field"><span>Personne assignée <em>Facultatif</em></span><span className="form-select"><select value={assigneeId ?? ''} onChange={(event) => setAssigneeId(event.target.value ? Number(event.target.value) : null)}><option value="">Personne pour le moment</option>{users.map((user) => <option value={user.id} key={user.id}>{user.name}</option>)}</select><ChevronDown size={15} /></span></label>
          <div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Annuler</button><button type="submit" className="primary-button"><Check size={16} />{task ? 'Enregistrer' : 'Créer la tâche'}</button></div>
        </form>
      </section>
    </div>
  );
}
