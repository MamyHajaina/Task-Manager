import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DeleteTaskDialog } from './DeleteTaskDialog';

const task = { id: 3, title: 'Archiver les notes', description: null, status: 'DONE' as const, priority: 'LOW' as const, assigneeId: null, createdAt: '2026-05-03T00:00:00.000Z' };

describe('DeleteTaskDialog', () => {
  afterEach(cleanup);

  it('affiche une confirmation accessible et distingue annuler de supprimer', () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(<DeleteTaskDialog task={task} onCancel={onCancel} onConfirm={onConfirm} />);

    expect(screen.getByRole('alertdialog').textContent).toContain('Archiver les notes');
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }));
    expect(onCancel).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer la tâche' }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
