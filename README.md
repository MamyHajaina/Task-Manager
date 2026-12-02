# TaskFlow — Gestionnaire de tâches Kanban

TaskFlow est une application de gestion de tâches Kanban développée pour un test technique de recrutement. Elle permet de consulter, créer, modifier, assigner et supprimer des tâches, puis de les organiser par statut.

## Stack technique

- Next.js App Router, React et TypeScript pour l’interface.
- Zustand pour l’état partagé, la recherche et les filtres locaux.
- `@dnd-kit/core` pour le glisser-déposer entre colonnes.
- NestJS et TypeScript pour l’API REST.
- `@nestjs/swagger` pour la documentation OpenAPI de l’API.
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

Le frontend est découpé par responsabilité : `components/` regroupe l’interface réutilisable et les interactions, `services/` centralise les appels HTTP, `stores/` porte les données client et les actions Zustand, `types/` aligne les contrats TypeScript sur l’API, et `lib/` contient les utilitaires partagés. La page Server Component récupère tâches et utilisateurs avant de les transmettre au client. Un provider crée un store Zustand isolé par tableau afin que le rendu serveur ne partage pas les données entre requêtes. Le middleware `persist` conserve les filtres locaux. Les tâches filtrées restent calculées via un sélecteur et ne sont pas stockées en double.

## Prérequis

- Node.js 24.15 ou supérieur et npm (les outils NestJS 12 déclarent cette version minimale; les builds locaux ont aussi été vérifiés avec Node.js 24.11).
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

La documentation interactive OpenAPI est disponible sur [http://localhost:3001/api/docs](http://localhost:3001/api/docs) hors production. Le tri des tâches accepte `sortBy=createdAt|title|priority` et `sortOrder=asc|desc`.

## Lancer avec Docker Compose

Depuis la racine du dépôt :

```bash
docker compose up --build
```

Compose construit les deux applications, applique les migrations, insère les utilisateurs initiaux et conserve SQLite dans le volume `task-manager-data`. Le frontend est servi sur le port 3000, l’API sur 3001 et Swagger sur [http://localhost:3001/api/docs](http://localhost:3001/api/docs).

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

Les tests unitaires Nest utilisent des mocks Prisma. `npm run test:e2e` crée une base SQLite temporaire sous le répertoire temporaire du système, y applique les migrations et supprime le dossier après l’exécution; la base de développement n’est pas utilisée.

## Fonctionnalités

- Tableau avec les colonnes « À faire », « En cours » et « Terminé ».
- Chargement des tâches et des utilisateurs depuis l’API.
- Création, modification, suppression, assignation et désassignation de tâches.
- Mise à jour optimiste du statut avec rollback en cas d’échec API.
- Recherche par titre et filtres combinables par priorité et utilisateur assigné.
- Déplacement entre statuts par boutons précédent/suivant sur chaque carte.
- Glisser-déposer accessible au clavier et à la souris entre les colonnes.
- Dialogue personnalisé avec confirmation avant suppression.
- Tri API configurable avec `sortBy=createdAt|title|priority` et `sortOrder=asc|desc` (par défaut : date de création décroissante).
- Persistance des filtres de recherche, de priorité et de personne assignée via Zustand.
- Premier chargement des tâches et utilisateurs par un Server Component Next.js.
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
