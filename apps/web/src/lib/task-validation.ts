export const TASK_TITLE_REQUIRED_MESSAGE = 'Le titre de la tâche est obligatoire.';

export function validateTaskTitle(title: string): string | null {
  return title.trim() ? null : TASK_TITLE_REQUIRED_MESSAGE;
}
