import { api } from '@/lib/api';
import type { CreateTaskInput, Task, TaskStatus, UpdateTaskInput } from '@/types/task';

export type TaskQuery = {
  sortBy?: 'createdAt' | 'title' | 'priority';
  sortOrder?: 'asc' | 'desc';
};

export const taskService = {
  async getTasks(params?: TaskQuery): Promise<Task[]> {
    const response = await api.get<Task[]>('/tasks', { params });
    return response.data;
  },

  async getTaskById(id: number): Promise<Task> {
    const response = await api.get<Task>(`/tasks/${id}`);
    return response.data;
  },

  async createTask(data: CreateTaskInput): Promise<Task> {
    const response = await api.post<Task>('/tasks', data);
    return response.data;
  },

  async updateTask(id: number, data: UpdateTaskInput): Promise<Task> {
    const response = await api.patch<Task>(`/tasks/${id}`, data);
    return response.data;
  },

  async updateTaskStatus(id: number, status: TaskStatus): Promise<Task> {
    const response = await api.patch<Task>(`/tasks/${id}/status`, { status });
    return response.data;
  },

  async assignTask(id: number, assigneeId: number | null): Promise<Task> {
    const response = await api.patch<Task>(`/tasks/${id}/assign`, { assigneeId });
    return response.data;
  },

  async deleteTask(id: number): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },
};
