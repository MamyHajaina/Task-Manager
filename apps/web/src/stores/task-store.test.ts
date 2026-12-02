import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../services/task-service', () => ({
  taskService: {
    getTasks: vi.fn(), createTask: vi.fn(), updateTask: vi.fn(),
    updateTaskStatus: vi.fn(), assignTask: vi.fn(), deleteTask: vi.fn(),
  },
}));
vi.mock('../services/user-service', () => ({ userService: { getUsers: vi.fn() } }));

import { taskService } from '../services/task-service';
import { userService } from '../services/user-service';
import { createTaskStore, selectFilteredTasks, useTaskStore } from './task-store';
import type { Task } from '../types/task';
import type { User } from '../types/user';

const users: User[] = [
  { id: 1, name: 'Aina Rakoto', email: 'aina@example.test' },
  { id: 2, name: 'Hery Randria', email: 'hery@example.test' },
];
const tasks: Task[] = [
  { id: 101, title: 'Préparer le lancement', description: 'Vérifier le planning de lancement', status: 'TODO', priority: 'HIGH', assigneeId: 1, createdAt: '2026-05-01T00:00:00.000Z' },
  { id: 102, title: 'Rédiger le compte rendu', description: null, status: 'IN_PROGRESS', priority: 'MEDIUM', assigneeId: 2, createdAt: '2026-05-02T00:00:00.000Z' },
  { id: 103, title: 'Archiver les notes', description: null, status: 'DONE', priority: 'LOW', assigneeId: null, createdAt: '2026-05-03T00:00:00.000Z' },
];

function resetStore() {
  useTaskStore.setState({
    tasks: [], users: [], search: '', priorityFilter: 'ALL', assigneeFilter: 'ALL',
    isLoading: false, error: null, pendingStatusIds: [], isTaskModalOpen: false,
    editingTaskId: null, newTaskStatus: 'TODO',
  });
}

describe('useTaskStore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetStore();
  });

  it('charge les tâches et utilisateurs depuis les services API', async () => {
    vi.mocked(taskService.getTasks).mockResolvedValue(tasks);
    vi.mocked(userService.getUsers).mockResolvedValue(users);

    await useTaskStore.getState().fetchTasks();

    expect(useTaskStore.getState().tasks).toEqual(tasks);
    expect(useTaskStore.getState().users).toEqual(users);
    expect(useTaskStore.getState().isLoading).toBe(false);
    expect(taskService.getTasks).toHaveBeenCalledWith({ sortBy: 'createdAt', sortOrder: 'desc' });
  });

  it('met le statut à jour immédiatement, puis le restaure si l’API échoue', async () => {
    useTaskStore.setState({ tasks });
    vi.mocked(taskService.updateTaskStatus).mockRejectedValue(new Error('API indisponible'));

    const pending = useTaskStore.getState().moveTask(101, 'DONE');
    expect(useTaskStore.getState().tasks[0].status).toBe('DONE');
    await expect(pending).rejects.toThrow('API indisponible');
    expect(useTaskStore.getState().tasks[0].status).toBe('TODO');
    expect(useTaskStore.getState().pendingStatusIds).toEqual([]);
  });

  it('dérive les filtres de recherche, statut et personne assignée', () => {
    useTaskStore.setState({ tasks, search: 'COMPTE', priorityFilter: 'MEDIUM', assigneeFilter: '2' });

    expect(selectFilteredTasks(useTaskStore.getState()).map((task) => task.id)).toEqual([102]);
    expect(useTaskStore.getState().tasks).toHaveLength(3);
  });

  it('garde l’ouverture de la modale et son mode dans le store', () => {
    useTaskStore.getState().openCreateModal('IN_PROGRESS');
    expect(useTaskStore.getState()).toMatchObject({ isTaskModalOpen: true, editingTaskId: null, newTaskStatus: 'IN_PROGRESS' });

    useTaskStore.getState().openEditModal(102);
    expect(useTaskStore.getState()).toMatchObject({ isTaskModalOpen: true, editingTaskId: 102 });
    useTaskStore.getState().closeTaskModal();
    expect(useTaskStore.getState().isTaskModalOpen).toBe(false);
  });

  it('initialise un store isolé avec les données fournies par le Server Component', () => {
    const serverLoadedStore = createTaskStore({ tasks, users });

    expect(serverLoadedStore.getState().tasks).toEqual(tasks);
    expect(serverLoadedStore.getState().users).toEqual(users);
    expect(serverLoadedStore.persist.getOptions().name).toBe('taskflow-filters');
  });
});
