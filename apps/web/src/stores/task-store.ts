import { create } from 'zustand';
import { initialTasks, users as initialUsers } from '../lib/mock-data';
import type { Task, TaskStatus } from '../types/task';
import type { User } from '../types/user';

export type TaskDraft = Omit<Task, 'id' | 'createdAt'>;
export type TaskChanges = Partial<TaskDraft>;

export type TaskState = {
  tasks: Task[];
  users: User[];
  search: string;
  statusFilter: TaskStatus | 'ALL';
  assigneeFilter: string | 'ALL';
  isLoading: boolean;
  error: string | null;
  setTasks: (tasks: Task[]) => void;
  setUsers: (users: User[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: number, changes: TaskChanges) => void;
  deleteTask: (id: number) => void;
  updateTaskStatus: (id: number, status: TaskStatus) => void;
  setSearch: (search: string) => void;
  setStatusFilter: (status: TaskStatus | 'ALL') => void;
  setAssigneeFilter: (assigneeId: string | 'ALL') => void;
  setLoading: (isLoading: boolean) => void;
  setError: (error: string | null) => void;
};

export const useTaskStore = create<TaskState>((set) => ({
  tasks: initialTasks,
  users: initialUsers,
  search: '',
  statusFilter: 'ALL',
  assigneeFilter: 'ALL',
  isLoading: false,
  error: null,

  setTasks: (tasks) => set({ tasks }),
  setUsers: (users) => set({ users }),
  addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),
  updateTask: (id, changes) => set((state) => ({
    tasks: state.tasks.map((task) => task.id === id ? { ...task, ...changes } : task),
  })),
  deleteTask: (id) => set((state) => ({
    tasks: state.tasks.filter((task) => task.id !== id),
  })),
  updateTaskStatus: (id, status) => set((state) => ({
    tasks: state.tasks.map((task) => task.id === id ? { ...task, status } : task),
  })),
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

export function createTask(
  values: TaskDraft,
  options: { id?: number; createdAt?: string } = {},
): Task {
  return {
    ...values,
    id: options.id ?? Date.now(),
    createdAt: options.createdAt ?? new Date().toISOString(),
  };
}

