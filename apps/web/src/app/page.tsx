import TaskBoardClient from './TaskBoardClient';
import type { InitialTaskData } from '@/stores/task-store';
import type { Task } from '@/types/task';
import type { User } from '@/types/user';

export default async function Home() {
  const apiUrl = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';
  let initialData: InitialTaskData;

  try {
    const [tasksResponse, usersResponse] = await Promise.all([
      fetch(`${apiUrl}/tasks?sortBy=createdAt&sortOrder=desc`, { cache: 'no-store' }),
      fetch(`${apiUrl}/users`, { cache: 'no-store' }),
    ]);
    if (!tasksResponse.ok || !usersResponse.ok) throw new Error('API indisponible');
    const [tasks, users] = await Promise.all([
      tasksResponse.json() as Promise<Task[]>,
      usersResponse.json() as Promise<User[]>,
    ]);

    initialData = { tasks, users };
  } catch {
    initialData = { tasks: [], users: [], error: 'Impossible de charger les tâches depuis l’API. Vérifiez que le serveur est démarré puis réessayez.' };
  }

  return <TaskBoardClient initialData={initialData} />;
}
