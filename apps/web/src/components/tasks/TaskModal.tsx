'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { useTaskStore } from '@/stores/task-store';
import { validateTaskTitle } from '@/lib/task-validation';
import { priorityLabels, statusLabels, taskPriorities, taskStatuses, type CreateTaskInput, type Task, type TaskPriority, type TaskStatus } from '@/types/task';

type TaskModalProps = {
  open: boolean;
  task: Task | null;
  initialStatus: TaskStatus;
  isSaving: boolean;
  onClose: () => void;
  onSave: (task: CreateTaskInput, id?: number) => Promise<void>;
};

export function TaskModal({ open, task, initialStatus, isSaving, onClose, onSave }: TaskModalProps) {
  if (!open) return null;
  return (
    <TaskModalForm
      key={task?.id ?? `new-${initialStatus}`}
      task={task}
      initialStatus={initialStatus}
      isSaving={isSaving}
      onClose={onClose}
      onSave={onSave}
    />
  );
}

type TaskModalFormProps = Omit<TaskModalProps, 'open'>;

function TaskModalForm({ task, initialStatus, isSaving, onClose, onSave }: TaskModalFormProps) {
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const validationError = validateTaskTitle(title);
    if (validationError) {
      setError(validationError);
      return;
    }
    await onSave({ title: cleanTitle, description: description.trim(), status, priority, assigneeId }, task?.id);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="task-modal-title" aria-busy={isSaving}>
        <div className="modal-header">
          <div><span className="modal-kicker">GESTION DE TÂCHE</span><h2 id="task-modal-title">{task ? 'Modifier la tâche' : 'Nouvelle tâche'}</h2><p>Complétez les informations ci-dessous pour continuer.</p></div>
          <button type="button" className="modal-close" aria-label="Fermer" onClick={onClose} disabled={isSaving}><X size={19} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <label className="form-field"><span>Titre <i>*</i></span><input autoFocus required value={title} onChange={(event) => { setTitle(event.target.value); setError(''); }} placeholder="Ex. Préparer la présentation" maxLength={200} aria-invalid={Boolean(error)} aria-describedby="task-title-hint" disabled={isSaving} /><small id="task-title-hint" role={error ? 'alert' : undefined}>{error || 'Donnez un nom clair et concis à votre tâche.'}</small></label>
          <label className="form-field"><span>Description <em>Facultatif</em></span><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Ajoutez quelques détails utiles..." rows={3} maxLength={5000} disabled={isSaving} /></label>
          <div className="form-grid">
            <label className="form-field"><span>Priorité</span><span className="form-select"><select value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)} disabled={isSaving}>{taskPriorities.map((value) => <option value={value} key={value}>{priorityLabels[value]}</option>)}</select><ChevronDown size={15} /></span></label>
            <label className="form-field"><span>Statut</span><span className="form-select"><select value={status} onChange={(event) => setStatus(event.target.value as TaskStatus)} disabled={isSaving}>{taskStatuses.map((value) => <option value={value} key={value}>{statusLabels[value]}</option>)}</select><ChevronDown size={15} /></span></label>
          </div>
          <label className="form-field"><span>Personne assignée <em>Facultatif</em></span><span className="form-select"><select value={assigneeId ?? ''} onChange={(event) => setAssigneeId(event.target.value ? Number(event.target.value) : null)} disabled={isSaving}><option value="">Personne pour le moment</option>{users.map((user) => <option value={user.id} key={user.id}>{user.name}</option>)}</select><ChevronDown size={15} /></span></label>
          <div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose} disabled={isSaving}>Annuler</button><button type="submit" className="primary-button" disabled={isSaving}><Check size={16} />{isSaving ? 'Enregistrement…' : task ? 'Enregistrer' : 'Créer la tâche'}</button></div>
        </form>
      </section>
    </div>
  );
}
