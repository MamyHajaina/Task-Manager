import type { Task } from '../types/task';
import type { User } from '../types/user';

export const users: User[] = [
  { id: 1, name: 'Mamy Hajaina', email: 'mamy@example.test', initials: 'MH', color: 'lavender' },
  { id: 2, name: 'Toky Andria', email: 'toky@example.test', initials: 'TA', color: 'peach' },
  { id: 3, name: 'Julien Rakoto', email: 'julien@example.test', initials: 'JR', color: 'blue' },
  { id: 4, name: 'Sarah Naina', email: 'sarah@example.test', initials: 'SN', color: 'mint' },
];

export const initialTasks: Task[] = [
  {
    id: 101,
    title: 'Refonte de la page d’accueil',
    description: 'Repenser la hiérarchie visuelle et moderniser les sections principales.',
    status: 'TODO',
    priority: 'HIGH',
    assigneeId: 1,
    createdAt: '2026-11-29T09:30:00.000Z',
  },
  {
    id: 102,
    title: 'Préparer les maquettes mobile',
    description: 'Décliner les écrans du tableau de bord pour les petits formats.',
    status: 'TODO',
    priority: 'MEDIUM',
    assigneeId: 4,
    createdAt: '2026-11-28T11:15:00.000Z',
  },
  {
    id: 103,
    title: 'Mise à jour des composants',
    description: 'Harmoniser les boutons, champs et états interactifs.',
    status: 'TODO',
    priority: 'LOW',
    assigneeId: 2,
    createdAt: '2026-11-27T14:20:00.000Z',
  },
  {
    id: 104,
    title: 'Intégration du tableau Kanban',
    description: 'Construire les colonnes et les cartes de tâches responsive.',
    status: 'IN_PROGRESS',
    priority: 'HIGH',
    assigneeId: 1,
    createdAt: '2026-11-26T08:45:00.000Z',
  },
  {
    id: 105,
    title: 'Valider le parcours de création',
    description: 'Vérifier les étapes et les informations nécessaires au formulaire.',
    status: 'IN_PROGRESS',
    priority: 'MEDIUM',
    assigneeId: 3,
    createdAt: '2026-11-25T16:00:00.000Z',
  },
  {
    id: 106,
    title: 'Définir les couleurs du produit',
    description: 'Créer une palette accessible pour les priorités et les statuts.',
    status: 'DONE',
    priority: 'LOW',
    assigneeId: 4,
    createdAt: '2026-11-23T12:10:00.000Z',
  },
  {
    id: 107,
    title: 'Créer le kit de démarrage',
    description: 'Documenter les conventions et les composants de base.',
    status: 'DONE',
    priority: 'MEDIUM',
    assigneeId: 2,
    createdAt: '2026-11-21T10:00:00.000Z',
  },
];
