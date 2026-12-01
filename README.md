# TaskFlow — Gestionnaire de tâches Kanban

TaskFlow est une application de gestion de tâches Kanban développée pour un test technique de recrutement. Elle permet de consulter, créer, modifier, assigner et supprimer des tâches, puis de les organiser par statut.

## Stack technique

- Next.js App Router, React et TypeScript pour l’interface.
- Zustand pour l’état partagé, la recherche et les filtres locaux.
- NestJS et TypeScript pour l’API REST.
- Prisma et SQLite pour la persistance.
- Jest et Supertest pour les tests backend.
- Vitest et Testing Library pour les tests frontend du store et des composants React.

## Organisation

```text
apps/
├── api/   # API NestJS, Prisma, migrations et tests Jest/Supertest
└── web/   # Interface Next.js, composants, services Axios et store Zustand
```

Les services du frontend centralisent les routes REST. Le store charge les tâches et utilisateurs de l’API; il n’utilise pas de données fictives en cas d’erreur. Les filtres sont appliqués dans le navigateur. Le changement de statut met à jour l’affichage immédiatement et restaure l’ancien statut si l’API échoue.

## Organisation du frontend

Le frontend est découpé par responsabilité : `components/` regroupe l’interface réutilisable et les interactions, `services/` centralise les appels HTTP, `stores/` porte les données client et les actions Zustand, `types/` aligne les contrats TypeScript sur l’API, et `lib/` contient les utilitaires partagés. La page assemble ces composants sans dupliquer leur logique. Les filtres sont calculés par un sélecteur à partir des tâches et filtres du store; les données filtrées ne sont pas stockées séparément. La modale est également pilotée par Zustand pour rendre son état accessible à l’ensemble de l’interface.

## Prérequis

- Node.js 24.9 ou supérieur (Jest 30 requiert cette prise en charge ESM; vérifié avec Node.js 24.11).
- npm.

## Installation

Installer les dépendances séparément dans chaque application :

```bash
cd apps/api
npm install

cd ../web
npm install
```

## Configuration

Créer les fichiers locaux à partir des exemples :

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Valeurs locales par défaut :

```env
# apps/api/.env
DATABASE_URL="file:./dev.db"
PORT=3001
FRONTEND_ORIGIN="http://localhost:3000"
```

```env
# apps/web/.env.local
NEXT_PUBLIC_API_URL=http://localhost:3001
```

Les fichiers `.env` et `.env.local` restent locaux et sont ignorés par Git. Ne placez pas de secrets dans les fichiers d’exemple.

## Base de données

Depuis `apps/api`, générer Prisma Client, appliquer les migrations et insérer les utilisateurs initiaux :

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

Le seed utilise des upserts et peut être relancé. Pour ouvrir Prisma Studio :

```bash
npm run db:studio
```

## Démarrage

Lancer chaque application dans un terminal distinct :

```bash
# Terminal 1
cd apps/api
npm run start:dev
```

```bash
# Terminal 2
cd apps/web
npm run dev
```

Le frontend est disponible sur [http://localhost:3000](http://localhost:3000), l’API sur [http://localhost:3001](http://localhost:3001).

## Tests et vérifications

```bash
# Backend, depuis apps/api
npm test
npm run test:e2e
npm run test:cov
npm run build
npm run lint

# Frontend, depuis apps/web
npm test
npm run test:frontend
npm run test:store
npm run lint
npm exec tsc -- --noEmit
npm run build
```

Les tests frontend Vitest couvrent les actions et sélecteurs du store, les colonnes Kanban, les états visibles, et la validation et soumission du formulaire via Testing Library.

## Fonctionnalités

- Tableau avec les colonnes « À faire », « En cours » et « Terminé ».
- Chargement des tâches et des utilisateurs depuis l’API.
- Création, modification, suppression, assignation et désassignation de tâches.
- Mise à jour optimiste du statut avec rollback en cas d’échec API.
- Confirmation avant suppression d’une tâche.
- Recherche par titre et filtres combinables par statut et utilisateur assigné.
- États de chargement, erreur avec nouvelle tentative, liste vide et résultats de recherche vides.
- Modale de création et de modification avec validation du titre.
- Colonnes Kanban défilables horizontalement sur tablette et mobile.

## Choix techniques

- **NestJS** organise les routes et services backend en modules et fournit les outils de validation utilisés par l’API.
- **Prisma** fournit un accès typé au modèle relationnel et gère les migrations.
- **SQLite** garde la base de développement locale et légère, sans serveur de base séparé.
- **Zustand** partage les données et les filtres entre les composants avec peu de structure supplémentaire.
- **Mise à jour optimiste du statut** rend le déplacement Kanban immédiat; le rollback garde l’interface cohérente lorsque l’API refuse la modification.

## Utilisation de l’IA

Une IA a servi d’outil d’assistance au développement, à la structuration du code, à la résolution de problèmes et à la préparation des tests et de la documentation. Le code produit a été adapté au projet et vérifié avec les commandes indiquées ci-dessus.
