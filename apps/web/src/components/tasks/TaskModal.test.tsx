import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TaskModal } from './TaskModal';
import { useTaskStore } from '@/stores/task-store';
import type { CreateTaskInput } from '@/types/task';

describe('TaskModal', () => {
  const onSave = vi.fn<(_task: CreateTaskInput, _id?: number) => Promise<void>>().mockResolvedValue(undefined);
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useTaskStore.setState({ users: [{ id: 8, name: 'Miora Andry', email: 'miora@example.test' }] });
  });
  afterEach(cleanup);

  it('valide le titre et transmet les champs de création, dont l’assignation', async () => {
    render(<TaskModal open task={null} initialStatus="IN_PROGRESS" isSaving={false} onClose={onClose} onSave={onSave} />);
    fireEvent.submit(screen.getByRole('dialog').querySelector('form')!);
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Titre/), { target: { value: '  Préparer la démo  ' } });
    fireEvent.change(screen.getByLabelText('Description Facultatif'), { target: { value: 'Répéter le parcours' } });
    fireEvent.change(screen.getByLabelText('Personne assignée Facultatif'), { target: { value: '8' } });
    fireEvent.click(screen.getByRole('button', { name: 'Créer la tâche' }));

    expect(onSave).toHaveBeenCalledWith({ title: 'Préparer la démo', description: 'Répéter le parcours', status: 'IN_PROGRESS', priority: 'MEDIUM', assigneeId: 8 }, undefined);
  });

  it('préremplit le formulaire en modification et appelle onSave avec l’identifiant', () => {
    const task = { id: 5, title: 'Tâche existante', description: 'Description', status: 'TODO' as const, priority: 'HIGH' as const, assigneeId: null, createdAt: '2026-05-01T00:00:00.000Z' };
    render(<TaskModal open task={task} initialStatus="TODO" isSaving={false} onClose={onClose} onSave={onSave} />);
    expect(screen.getByLabelText(/Titre/)).toHaveProperty('value', 'Tâche existante');
    fireEvent.change(screen.getByLabelText(/Titre/), { target: { value: 'Tâche mise à jour' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(onSave).toHaveBeenCalledWith({ title: 'Tâche mise à jour', description: 'Description', status: 'TODO', priority: 'HIGH', assigneeId: null }, 5);
  });
});
