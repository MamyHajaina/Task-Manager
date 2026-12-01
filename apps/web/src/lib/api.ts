import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001',
  headers: { 'Content-Type': 'application/json' },
});

export function getApiErrorMessage(error: unknown): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.';
  }

  if (!error.response) {
    return 'Impossible de joindre le serveur. Vérifiez que l’API est démarrée.';
  }

  const data: unknown = error.response.data;
  if (typeof data === 'object' && data !== null && 'message' in data) {
    const message = data.message;
    if (typeof message === 'string') return message;
    if (Array.isArray(message)) return message.filter((item): item is string => typeof item === 'string').join(' ');
  }

  return `La requête a échoué (HTTP ${error.response.status}).`;
}
