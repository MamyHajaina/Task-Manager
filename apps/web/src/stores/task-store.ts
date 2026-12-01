import { create } from 'zustand';
import { getApiErrorMessage } from '../lib/api';
import { taskService } from '../services/task-service';
import { userService } from '../services/user-service';
import type { CreateTaskInput, Task, TaskStatus, UpdateTaskInput } from '../types/task';
import type { User } from '../types/user';

export type TaskState = {
  tasks: Task[];
  users: User[];
  search: string;
  statusFilter: TaskStatus | 'ALL';
  assigneeFilter: string | 'ALL';
  isLoading: boolean;
  error: string | null;
  pendingStatusIds: number[];
  isTaskModalOpen: boolean;
  editingTaskId: number | null;
  newTaskStatus: TaskStatus;
  setTasks: (tasks: Task[]) => void;
  setUsers: (users: User[]) => void;
  fetchTasks: () => Promise<void>;
  addTask: (data: CreateTaskInput) => Promise<Task>;
  updateTask: (id: number, changes: UpdateTaskInput) => Promise<Task>;
  deleteTask: (id: number) => Promise<void>;
  moveTask: (id: number, status: TaskStatus) => Promise<Task | null>;
  assignTask: (id: number, assigneeId: number | null) => Promise<Task>;
  openCreateModal: (status?: TaskStatus) => void;
  openEditModal: (taskId: number) => void;
  closeTaskModal: () => void;
  setSearch: (search: string) => void;
  setStatusFilter: (status: TaskStatus | 'ALL') => void;
  setAssigneeFilter: (assigneeId: string | 'ALL') => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
};

let initialLoad: Promise<void> | null = null;

function replaceTask(tasks: Task[], updatedTask: Task): Task[] {
  return tasks.map((task) => task.id === updatedTask.id ? updatedTask : task);
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  users: [],
  search: '',
  statusFilter: 'ALL',
  assigneeFilter: 'ALL',
  isLoading: true,
  error: null,
  pendingStatusIds: [],
  isTaskModalOpen: false,
  editingTaskId: null,
  newTaskStatus: 'TODO',

  setTasks: (tasks) => set({ tasks }),
  setUsers: (users) => set({ users }),

  fetchTasks: () => {
    if (initialLoad) return initialLoad;

    set({ isLoading: true, error: null });
    initialLoad = Promise.all([userService.getUsers(), taskService.getTasks()])
      .then(([users, tasks]) => set({ users, tasks, error: null }))
      .catch((error: unknown) => {
        set({ error: getApiErrorMessage(error) });
        throw error;
      })
      .finally(() => {
        set({ isLoading: false });
        initialLoad = null;
      });

    return initialLoad;
  },

  addTask: async (data) => {
    const task = await taskService.createTask(data);
    set((state) => ({ tasks: [task, ...state.tasks] }));
    return task;
  },

  updateTask: async (id, changes) => {
    const task = await taskService.updateTask(id, changes);
    set((state) => ({ tasks: replaceTask(state.tasks, task) }));
    return task;
  },

  deleteTask: async (id) => {
    await taskService.deleteTask(id);
    set((state) => ({ tasks: state.tasks.filter((task) => task.id !== id) }));
  },

  moveTask: async (id, status) => {
    const task = get().tasks.find((item) => item.id === id);
    if (!task || get().pendingStatusIds.includes(id)) return null;
    if (task.status === status) return task;

    const previousStatus = task.status;
    set((state) => ({
      tasks: state.tasks.map((item) => item.id === id ? { ...item, status } : item),
      pendingStatusIds: [...state.pendingStatusIds, id],
    }));

    try {
      const updatedTask = await taskService.updateTaskStatus(id, status);
      set((state) => ({ tasks: replaceTask(state.tasks, updatedTask) }));
      return updatedTask;
    } catch (error) {
      set((state) => ({
        tasks: state.tasks.map((item) => item.id === id ? { ...item, status: previousStatus } : item),
      }));
      throw error;
    } finally {
      set((state) => ({ pendingStatusIds: state.pendingStatusIds.filter((pendingId) => pendingId !== id) }));
    }
  },

  assignTask: async (id, assigneeId) => {
    const task = await taskService.assignTask(id, assigneeId);
    set((state) => ({ tasks: replaceTask(state.tasks, task) }));
    return task;
  },

  openCreateModal: (newTaskStatus = 'TODO') => set({
    isTaskModalOpen: true,
    editingTaskId: null,
    newTaskStatus,
  }),
  openEditModal: (editingTaskId) => set({ isTaskModalOpen: true, editingTaskId }),
  closeTaskModal: () => set({ isTaskModalOpen: false, editingTaskId: null }),

  setSearch: (search) => set({ search }),
  setStatusFilter: (statusFilter) => set({ statusFilter }),
  setAssigneeFilter: (assigneeFilter) => set({ assigneeFilter }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));

export function selectFilteredTasks(state: TaskState): Task[] {
  const normalizedSearch = state.search.trim().toLocaleLowerCase('fr');

  return state.tasks.filter((task) => {
    const matchesSearch = !normalizedSearch || task.title.toLocaleLowerCase('fr').includes(normalizedSearch);
    const matchesStatus = state.statusFilter === 'ALL' || task.status === state.statusFilter;
    const matchesAssignee = state.assigneeFilter === 'ALL' || String(task.assigneeId) === state.assigneeFilter;
    return matchesSearch && matchesStatus && matchesAssignee;
  });
}
