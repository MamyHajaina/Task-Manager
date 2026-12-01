/* eslint-disable @typescript-eslint/no-require-imports */

const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const ts = require('typescript');

require.extensions['.ts'] = (module, filename) => {
  const source = fs.readFileSync(filename, 'utf8');
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  module._compile(outputText, filename);
};

const tasks = [
  { id: 101, title: 'Planifier le projet', description: null, status: 'TODO', priority: 'HIGH', assigneeId: 1, createdAt: '2026-12-01T09:00:00.000Z' },
  { id: 102, title: 'Préparer les maquettes', description: null, status: 'TODO', priority: 'MEDIUM', assigneeId: 4, createdAt: '2026-12-01T09:00:00.000Z' },
  { id: 103, title: 'Finaliser le rapport', description: null, status: 'IN_PROGRESS', priority: 'LOW', assigneeId: 1, createdAt: '2026-12-01T09:00:00.000Z' },
  { id: 104, title: 'Envoyer le compte rendu', description: null, status: 'DONE', priority: 'LOW', assigneeId: null, createdAt: '2026-12-01T09:00:00.000Z' },
];
const users = [{ id: 1, name: 'Alice Martin', email: 'alice@example.test' }];
const createdTask = { id: 201, title: 'Préparer la revue', description: null, status: 'TODO', priority: 'MEDIUM', assigneeId: 1, createdAt: '2026-12-01T09:00:00.000Z' };
let serviceTasks;

const taskService = {
  getTasks: async () => serviceTasks,
  getTaskById: async (id) => serviceTasks.find((task) => task.id === id),
  createTask: async (data) => ({ ...createdTask, ...data }),
  updateTask: async (id, changes) => ({ ...serviceTasks.find((task) => task.id === id), ...changes }),
  updateTaskStatus: async (id, status) => ({ ...serviceTasks.find((task) => task.id === id), status }),
  assignTask: async (id, assigneeId) => ({ ...serviceTasks.find((task) => task.id === id), assigneeId }),
  deleteTask: async () => undefined,
};
const userService = { getUsers: async () => users };

require.cache[require.resolve('../services/task-service.ts')] = { exports: { taskService } };
require.cache[require.resolve('../services/user-service.ts')] = { exports: { userService } };

const { selectFilteredTasks, useTaskStore } = require('./task-store.ts');

function resetStore() {
  serviceTasks = structuredClone(tasks);
  const store = useTaskStore.getState();
  store.setTasks(structuredClone(tasks));
  store.setUsers(users);
  store.setSearch('');
  store.setStatusFilter('ALL');
  store.setAssigneeFilter('ALL');
  store.setError(null);
  store.setLoading(false);
}

test('initialise le store sans données fictives', () => {
  const state = useTaskStore.getState();
  assert.deepEqual(state.tasks, []);
  assert.deepEqual(state.users, []);
  assert.equal(state.isLoading, true);
  assert.equal(state.error, null);
  assert.equal(state.statusFilter, 'ALL');
  assert.equal(state.assigneeFilter, 'ALL');
});

test('charge utilisateurs et tâches via les services API', async () => {
  resetStore();
  useTaskStore.getState().setTasks([]);
  await useTaskStore.getState().loadData();
  assert.equal(useTaskStore.getState().tasks.length, tasks.length);
  assert.deepEqual(useTaskStore.getState().users, users);
});

test('enregistre une erreur de chargement sans remplacer les données par des mocks', async () => {
  resetStore();
  useTaskStore.getState().setTasks([]);
  const originalGetUsers = userService.getUsers;
  userService.getUsers = async () => { throw new Error('API indisponible'); };
  await assert.rejects(useTaskStore.getState().loadData(), /API indisponible/);
  assert.equal(useTaskStore.getState().error, 'API indisponible');
  assert.equal(useTaskStore.getState().isLoading, false);
  assert.deepEqual(useTaskStore.getState().tasks, []);
  userService.getUsers = originalGetUsers;
});

test('ajoute une tâche créée par le backend au store', async () => {
  resetStore();
  const added = await useTaskStore.getState().addTask({ title: createdTask.title, priority: createdTask.priority });
  assert.equal(added.id, createdTask.id);
  assert.equal(useTaskStore.getState().tasks[0].id, createdTask.id);
});

test('remplace les champs avec la réponse de modification du backend', async () => {
  resetStore();
  await useTaskStore.getState().updateTask(101, { title: 'Titre mis à jour' });
  assert.equal(useTaskStore.getState().tasks.find((task) => task.id === 101)?.title, 'Titre mis à jour');
  assert.equal(useTaskStore.getState().tasks.find((task) => task.id === 102)?.title, tasks[1].title);
});

test('assigne ou désassigne la tâche depuis la réponse API', async () => {
  resetStore();
  await useTaskStore.getState().assignTask(101, null);
  assert.equal(useTaskStore.getState().tasks.find((task) => task.id === 101)?.assigneeId, null);
  await useTaskStore.getState().assignTask(101, 4);
  assert.equal(useTaskStore.getState().tasks.find((task) => task.id === 101)?.assigneeId, 4);
});

test('ne retire la tâche du store qu’après confirmation de suppression', async () => {
  resetStore();
  const originalDelete = taskService.deleteTask;
  taskService.deleteTask = async () => { throw new Error('API indisponible'); };
  await assert.rejects(useTaskStore.getState().deleteTask(101), /API indisponible/);
  assert.equal(useTaskStore.getState().tasks.some((task) => task.id === 101), true);
  taskService.deleteTask = originalDelete;
  await useTaskStore.getState().deleteTask(101);
  assert.equal(useTaskStore.getState().tasks.some((task) => task.id === 101), false);
});

test('met le statut à jour immédiatement et accepte la confirmation API', async () => {
  resetStore();
  let resolveRequest;
  taskService.updateTaskStatus = () => new Promise((resolve) => { resolveRequest = resolve; });
  const pending = useTaskStore.getState().updateTaskStatus(101, 'DONE');
  assert.equal(useTaskStore.getState().tasks.find((task) => task.id === 101)?.status, 'DONE');
  assert.deepEqual(useTaskStore.getState().pendingStatusIds, [101]);
  resolveRequest({ ...tasks[0], status: 'DONE' });
  await pending;
  assert.deepEqual(useTaskStore.getState().pendingStatusIds, []);
});

test('restaure le statut initial après un échec et ignore les doublons', async () => {
  resetStore();
  let rejectRequest;
  let requestCount = 0;
  taskService.updateTaskStatus = () => {
    requestCount += 1;
    return new Promise((_, reject) => { rejectRequest = reject; });
  };
  const pending = useTaskStore.getState().updateTaskStatus(101, 'DONE');
  assert.equal(await useTaskStore.getState().updateTaskStatus(101, 'IN_PROGRESS'), null);
  assert.equal(requestCount, 1);
  rejectRequest(new Error('Échec API'));
  await assert.rejects(pending, /Échec API/);
  assert.equal(useTaskStore.getState().tasks.find((task) => task.id === 101)?.status, 'TODO');
  assert.deepEqual(useTaskStore.getState().pendingStatusIds, []);
});

test('recherche par titre sans dépendre de la casse', () => {
  resetStore();
  useTaskStore.getState().setSearch('MAQUETTES');
  assert.deepEqual(selectFilteredTasks(useTaskStore.getState()).map((task) => task.id), [102]);
});

test('filtre par statut', () => {
  resetStore();
  useTaskStore.getState().setStatusFilter('DONE');
  assert.deepEqual(selectFilteredTasks(useTaskStore.getState()).map((task) => task.id), [104]);
});

test('filtre par utilisateur assigné', () => {
  resetStore();
  useTaskStore.getState().setAssigneeFilter('4');
  assert.deepEqual(selectFilteredTasks(useTaskStore.getState()).map((task) => task.id), [102]);
});

test('combine la recherche, le statut et l’utilisateur assigné', () => {
  resetStore();
  const store = useTaskStore.getState();
  store.setSearch('maquettes');
  store.setStatusFilter('TODO');
  store.setAssigneeFilter('4');
  assert.deepEqual(selectFilteredTasks(useTaskStore.getState()).map((task) => task.id), [102]);
});
