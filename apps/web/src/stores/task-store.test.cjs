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

const { initialTasks } = require('../lib/mock-data.ts');
const { selectFilteredTasks, useTaskStore } = require('./task-store.ts');

const newTask = {
  id: 201,
  title: 'Préparer la revue',
  description: null,
  status: 'TODO',
  priority: 'MEDIUM',
  assigneeId: 1,
  createdAt: '2026-12-01T09:00:00.000Z',
};

function resetStore() {
  const store = useTaskStore.getState();
  store.setTasks(initialTasks);
  store.setSearch('');
  store.setStatusFilter('ALL');
  store.setAssigneeFilter('ALL');
}

test('ajoute une tâche au store', () => {
  resetStore();
  useTaskStore.getState().addTask(newTask);
  assert.equal(useTaskStore.getState().tasks[0].id, newTask.id);
});

test('modifie les champs de la tâche ciblée', () => {
  resetStore();
  useTaskStore.getState().updateTask(101, { title: 'Titre mis à jour' });
  assert.equal(useTaskStore.getState().tasks.find((task) => task.id === 101)?.title, 'Titre mis à jour');
  assert.equal(useTaskStore.getState().tasks.find((task) => task.id === 102)?.title, initialTasks[1].title);
});

test('supprime une tâche et met à jour la liste', () => {
  resetStore();
  useTaskStore.getState().deleteTask(101);
  assert.equal(useTaskStore.getState().tasks.some((task) => task.id === 101), false);
});

test('change le statut d’une tâche', () => {
  resetStore();
  useTaskStore.getState().updateTaskStatus(101, 'DONE');
  assert.equal(useTaskStore.getState().tasks.find((task) => task.id === 101)?.status, 'DONE');
});

test('combine la recherche, le statut et l’utilisateur assigné', () => {
  resetStore();
  const store = useTaskStore.getState();
  store.setSearch('maquettes');
  store.setStatusFilter('TODO');
  store.setAssigneeFilter('4');
  assert.deepEqual(selectFilteredTasks(useTaskStore.getState()).map((task) => task.id), [102]);
});
