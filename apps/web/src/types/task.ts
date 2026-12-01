export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

import type { User } from './user';

export type Task = {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: number | null;
  createdAt: string;
  updatedAt?: string;
  assignee?: User | null;
};

export type CreateTaskInput = Pick<Task, 'title'> & Partial<Pick<Task, 'description' | 'status' | 'priority' | 'assigneeId'>>;
export type UpdateTaskInput = Partial<CreateTaskInput>;

export const taskStatuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
export const taskPriorities: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH'];

export const statusLabels: Record<TaskStatus, string> = {
  TODO: 'À faire',
  IN_PROGRESS: 'En cours',
  DONE: 'Terminé',
};

export const priorityLabels: Record<TaskPriority, string> = {
  LOW: 'Basse',
  MEDIUM: 'Moyenne',
  HIGH: 'Haute',
};
