'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, CircleX } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { Header } from '@/components/layout/Header';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { TaskModal } from '@/components/tasks/TaskModal';
import { createTask, useTaskStore } from '@/stores/task-store';
import type { Task, TaskStatus } from '@/types/task';

type Toast = { kind: 'success' | 'error'; message: string };

export default function Home() {
  const tasks = useTaskStore((state) => state.tasks);
  const { addTask, updateTask, deleteTask: deleteTaskFromStore } = useTaskStore(useShallow((state) => ({
    addTask: state.addTask,
    updateTask: state.updateTask,
    deleteTask: state.deleteTask,
  })));
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus>('TODO');
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = useCallback((message: string, kind: Toast['kind'] = 'success') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, kind });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => () => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
  }, []);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.getElementById('task-search')?.focus();
      }
    }
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  function openCreate(status: TaskStatus = 'TODO') {
    setEditingTask(null);
    setNewTaskStatus(status);
    setModalOpen(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  function saveTask(values: Omit<Task, 'id' | 'createdAt'>, id?: number) {
    if (id !== undefined) {
      updateTask(id, values);
      notify('La tâche a bien été mise à jour.');
    } else {
      addTask(createTask(values));
      notify('La tâche a bien été créée.');
    }
    setModalOpen(false);
    setEditingTask(null);
  }

  function deleteTask(task: Task) {
    deleteTaskFromStore(task.id);
    notify(`« ${task.title} » a été supprimée.`);
  }

  const activeTaskCount = tasks.filter((task) => task.status !== 'DONE').length;
  const completedTaskCount = tasks.filter((task) => task.status === 'DONE').length;

  return (
    <main className="app-shell">
      <div className="main-panel">
        <Header
          activeTaskCount={activeTaskCount}
          completedTaskCount={completedTaskCount}
          completionPercent={tasks.length ? Math.round((completedTaskCount / tasks.length) * 100) : 0}
          onCreate={() => openCreate()}
        />
        <KanbanBoard
          onCreate={openCreate}
          onEdit={openEdit}
          onDelete={deleteTask}
        />
        <footer className="page-footer"><span>© 2026 TaskFlow</span><span className="footer-status"><i /> Tout est à jour</span><span>Fait avec soin pour votre équipe</span></footer>
      </div>
      <TaskModal open={modalOpen} task={editingTask} initialStatus={newTaskStatus} onClose={() => { setModalOpen(false); setEditingTask(null); }} onSave={saveTask} />
      {toast && <div className={`toast toast-${toast.kind}`} role="status"><span>{toast.kind === 'success' ? <Check size={16} /> : <CircleX size={16} />}</span>{toast.message}</div>}
    </main>
  );
}
