import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KanbanBoard } from './KanbanBoard';
import { useTaskStore } from '@/stores/task-store';
import type { Task } from '@/types/task';
import type { User } from '@/types/user';

const users: User[] = [{ id: 1, name: 'Aina Rakoto', email: 'aina@example.test', initials: 'AR' }];
const tasks: Task[] = [
  { id: 1, title: 'Préparer le lancement', description: 'Vérifier le planning', status: 'TODO', priority: 'HIGH', assigneeId: 1, createdAt: '2026-05-01T00:00:00.000Z' },
  { id: 2, title: 'Rédiger le compte rendu', description: null, status: 'IN_PROGRESS', priority: 'MEDIUM', assigneeId: null, createdAt: '2026-05-02T00:00:00.000Z' },
  { id: 3, title: 'Archiver les notes', description: null, status: 'DONE', priority: 'LOW', assigneeId: null, createdAt: '2026-05-03T00:00:00.000Z' },
];

const callbacks = { onCreate: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn(), onMove: vi.fn() };

describe('KanbanBoard', () => {
  beforeEach(() => useTaskStore.setState({ tasks, users, search: '', priorityFilter: 'ALL', assigneeFilter: 'ALL', isLoading: false, error: null }));
  afterEach(() => { cleanup(); vi.clearAllMocks(); });

  it('affiche les trois colonnes, leurs comptes et les détails des cartes', () => {
    render(<KanbanBoard {...callbacks} />);

    expect(screen.getByRole('heading', { name: 'À faire' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'En cours' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Terminé' })).toBeTruthy();
    expect(screen.getByText('Préparer le lancement')).toBeTruthy();
    expect(screen.getByText('Haute')).toBeTruthy();
    expect(screen.getByText('Vérifier le planning')).toBeTruthy();
    expect(screen.getByText('Aina')).toBeTruthy();
    expect(screen.getAllByText('1')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: 'Déplacer Préparer le lancement vers le statut suivant' }));
    expect(callbacks.onMove).toHaveBeenCalledWith(tasks[0], 'IN_PROGRESS');
  });

  it('utilise un identifiant stable pour les instructions accessibles du glisser-déposer', () => {
    render(<KanbanBoard {...callbacks} />);
    expect(screen.getByRole('button', { name: 'Glisser Préparer le lancement' }).getAttribute('aria-describedby'))
      .toBe('task-board');
  });

  it('affiche un état de chargement, une erreur et un état vide', () => {
    useTaskStore.setState({ tasks: [], isLoading: true, error: null });
    const view = render(<KanbanBoard {...callbacks} />);
    expect(screen.getByText('Chargement des tâches')).toBeTruthy();

    view.rerender(<KanbanBoard {...callbacks} />);
    useTaskStore.setState({ isLoading: false, error: 'API indisponible' });
    view.rerender(<KanbanBoard {...callbacks} />);
    expect(screen.getByRole('alert').textContent).toContain('API indisponible');

    useTaskStore.setState({ error: null });
    view.rerender(<KanbanBoard {...callbacks} />);
    expect(screen.getByText('Aucune tâche pour le moment')).toBeTruthy();
  });
});
