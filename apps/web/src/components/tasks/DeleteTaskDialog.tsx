'use client';

import { AlertTriangle, X } from 'lucide-react';
import type { Task } from '@/types/task';

type DeleteTaskDialogProps = {
  task: Task | null;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteTaskDialog({ task, onCancel, onConfirm }: DeleteTaskDialogProps) {
  if (!task) return null;

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <section className="delete-dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-dialog-title" aria-describedby="delete-dialog-description">
        <button type="button" className="delete-dialog-close" aria-label="Fermer" onClick={onCancel}><X size={18} /></button>
        <span className="delete-dialog-icon"><AlertTriangle size={22} /></span>
        <h2 id="delete-dialog-title">Supprimer cette tâche ?</h2>
        <p id="delete-dialog-description">La tâche <strong>« {task.title} »</strong> sera supprimée définitivement.</p>
        <div className="delete-dialog-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>Annuler</button>
          <button type="button" className="delete-confirm-button" onClick={onConfirm}>Supprimer la tâche</button>
        </div>
      </section>
    </div>
  );
}
