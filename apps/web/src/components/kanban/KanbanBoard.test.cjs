/* eslint-disable @typescript-eslint/no-require-imports */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const Module = require('node:module');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

function transpileTypeScript(module, filename) {
  const source = fs.readFileSync(filename, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
  });
  module._compile(outputText, filename);
}

require.extensions['.ts'] = transpileTypeScript;
require.extensions['.tsx'] = transpileTypeScript;

const originalResolveFilename = Module._resolveFilename;
Module._resolveFilename = function resolveFilename(request, parent, isMain, options) {
  const resolvedRequest = request.startsWith('@/')
    ? path.resolve(__dirname, '../..', request.slice(2))
    : request;
  return originalResolveFilename.call(this, resolvedRequest, parent, isMain, options);
};

let tasks = [];
const users = [{ id: 7, name: 'Naina Rakoto', email: 'naina@example.test' }];
const taskService = {
  getTasks: async () => tasks,
  getTaskById: async () => tasks[0],
  createTask: async (data) => ({ id: 1, createdAt: '2026-12-01T09:00:00.000Z', ...data }),
  updateTask: async (id, changes) => ({ ...tasks.find((task) => task.id === id), ...changes }),
  updateTaskStatus: async (id, status) => ({ ...tasks.find((task) => task.id === id), status }),
  assignTask: async (id, assigneeId) => ({ ...tasks.find((task) => task.id === id), assigneeId }),
  deleteTask: async () => undefined,
};
const userService = { getUsers: async () => users };

require.cache[require.resolve('../../services/task-service.ts')] = { exports: { taskService } };
require.cache[require.resolve('../../services/user-service.ts')] = { exports: { userService } };

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { KanbanBoard } = require('@/components/kanban/KanbanBoard');
const { TaskModal } = require('@/components/tasks/TaskModal');
const { useTaskStore } = require('@/stores/task-store');
const { TASK_TITLE_REQUIRED_MESSAGE, validateTaskTitle } = require('@/lib/task-validation');

const fixtures = [
  { id: 11, title: 'Tâche prioritaire', description: 'Préparer la livraison.', status: 'TODO', priority: 'HIGH', assigneeId: 7, createdAt: '2026-12-01T09:00:00.000Z' },
  { id: 12, title: 'Tâche en cours', description: null, status: 'IN_PROGRESS', priority: 'MEDIUM', assigneeId: null, createdAt: '2026-12-01T09:00:00.000Z' },
  { id: 13, title: 'Tâche terminée', description: null, status: 'DONE', priority: 'LOW', assigneeId: null, createdAt: '2026-12-01T09:00:00.000Z' },
];

function renderBoard() {
  const state = useTaskStore.getState();
  Object.assign(useTaskStore.getInitialState(), {
    tasks: state.tasks,
    users: state.users,
    search: state.search,
    statusFilter: state.statusFilter,
    assigneeFilter: state.assigneeFilter,
    isLoading: state.isLoading,
    error: state.error,
  });
  return renderToStaticMarkup(React.createElement(KanbanBoard, {
    onCreate: () => undefined,
    onEdit: () => undefined,
    onDelete: () => undefined,
  }));
}

function resetStore(boardTasks) {
  tasks = boardTasks;
  Object.assign(useTaskStore.getInitialState(), {
    tasks: boardTasks,
    users,
    search: '',
    statusFilter: 'ALL',
    assigneeFilter: 'ALL',
    isLoading: false,
    error: null,
  });
  const state = useTaskStore.getState();
  state.setTasks(boardTasks);
  state.setUsers(users);
  state.setSearch('');
  state.setStatusFilter('ALL');
  state.setAssigneeFilter('ALL');
  state.setLoading(false);
  state.setError(null);
}

test('affiche les tâches, priorités, assignations et leur colonne de statut', () => {
  resetStore(fixtures);
  const markup = renderBoard();

  assert.match(markup, /Tâche prioritaire/);
  assert.match(markup, /Tâche en cours/);
  assert.match(markup, /Tâche terminée/);
  assert.match(markup, /column-todo[\s\S]*?Haute[\s\S]*?Tâche prioritaire/);
  assert.match(markup, /column-in_progress[\s\S]*?Moyenne[\s\S]*?Tâche en cours/);
  assert.match(markup, /column-done[\s\S]*?Basse[\s\S]*?Tâche terminée/);
  assert.match(markup, /Naina/);
});

test('affiche l’état vide et une action de création quand il n’y a aucune tâche', () => {
  resetStore([]);
  const markup = renderBoard();

  assert.match(markup, /Aucune tâche pour le moment/);
  assert.match(markup, /Créer une tâche/);
});

test('distingue une recherche sans résultat de la liste vide', () => {
  resetStore(fixtures);
  useTaskStore.getState().setSearch('introuvable');
  const markup = renderBoard();

  assert.match(markup, /Aucun résultat/);
  assert.match(markup, /modifier vos filtres ou votre recherche/);
  assert.doesNotMatch(markup, /Créer une tâche/);
});

test('affiche une erreur API et permet de réessayer', () => {
  resetStore([]);
  useTaskStore.getState().setError('Impossible de joindre le serveur.');
  const markup = renderBoard();

  assert.match(markup, /Connexion à l’API impossible/);
  assert.match(markup, /Impossible de joindre le serveur/);
  assert.match(markup, /Réessayer/);
});

test('le formulaire rend la validation, les choix et les actions attendus', () => {
  resetStore([]);
  const markup = renderToStaticMarkup(React.createElement(TaskModal, {
    open: true,
    task: null,
    initialStatus: 'TODO',
    isSaving: false,
    onClose: () => undefined,
    onSave: async () => undefined,
  }));

  assert.match(markup, /required=""/);
  assert.match(markup, /value="HIGH">Haute/);
  assert.match(markup, /value="IN_PROGRESS">En cours/);
  assert.match(markup, /value="7">Naina Rakoto/);
  assert.match(markup, /Annuler/);
  assert.match(markup, /Créer la tâche/);
});

test('refuse un titre vide ou constitué d’espaces et accepte un titre valide', () => {
  assert.equal(validateTaskTitle('   '), TASK_TITLE_REQUIRED_MESSAGE);
  assert.equal(validateTaskTitle('Nouvelle tâche'), null);
});
