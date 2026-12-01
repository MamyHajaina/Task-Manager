export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export type User = {
  id: number;
  name: string;
  initials: string;
  color: string;
};

export type Task = {
  id: number;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigneeId: number | null;
  createdAt: string;
};

export type TaskFilters = {
  search: string;
  status: TaskStatus | 'ALL';
  assigneeId: number | 'ALL';
};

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
