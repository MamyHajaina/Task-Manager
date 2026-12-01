'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, CircleX } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { TaskModal } from '@/components/tasks/TaskModal';
import { useTaskStore } from '@/stores/task-store';
import { getApiErrorMessage } from '@/lib/api';
import type { CreateTaskInput, Task, TaskStatus } from '@/types/task';

type Toast = { kind: 'success' | 'error'; message: string };

export default function Home() {
  const tasks = useTaskStore((state) => state.tasks);
  const loadData = useTaskStore((state) => state.loadData);
  const addTask = useTaskStore((state) => state.addTask);
  const updateTask = useTaskStore((state) => state.updateTask);
  const updateTaskStatus = useTaskStore((state) => state.updateTaskStatus);
  const assignTask = useTaskStore((state) => state.assignTask);
  const deleteTaskFromStore = useTaskStore((state) => state.deleteTask);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus>('TODO');
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deletingIds = useRef(new Set<number>());
  const savingRef = useRef(false);

  useEffect(() => {
    void loadData().catch(() => undefined);
  }, [loadData]);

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

  async function saveTask(values: CreateTaskInput, id?: number): Promise<void> {
    if (savingRef.current) return;
    savingRef.current = true;
    setIsSaving(true);
    try {
      if (id !== undefined) {
        const currentTask = tasks.find((task) => task.id === id);
        if (!currentTask) throw new Error('Cette tâche n’existe plus. Actualisez le tableau.');
        const statusChanged = Boolean(values.status && values.status !== currentTask.status);

        if (statusChanged && values.status) {
          const updatedStatus = await updateTaskStatus(id, values.status);
          if (!updatedStatus) throw new Error('Une mise à jour du statut est déjà en cours.');
        }
        if (values.assigneeId !== undefined && values.assigneeId !== currentTask.assigneeId) {
          await assignTask(id, values.assigneeId);
        }

        const fieldChanges = { title: values.title, description: values.description, priority: values.priority };
        await updateTask(id, fieldChanges);
        notify(statusChanged ? 'Le statut de la tâche a été mis à jour.' : 'La tâche a bien été mise à jour.');
      } else {
        await addTask(values);
        notify('La tâche a bien été créée.');
      }
      setModalOpen(false);
      setEditingTask(null);
    } catch (error) {
      notify(getApiErrorMessage(error), 'error');
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  }

  async function deleteTask(task: Task): Promise<void> {
    if (deletingIds.current.has(task.id)) return;
    deletingIds.current.add(task.id);
    try {
      await deleteTaskFromStore(task.id);
      notify(`« ${task.title} » a été supprimée.`);
    } catch (error) {
      notify(getApiErrorMessage(error), 'error');
    } finally {
      deletingIds.current.delete(task.id);
    }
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
      <TaskModal open={modalOpen} task={editingTask} initialStatus={newTaskStatus} isSaving={isSaving} onClose={() => { if (!isSaving) { setModalOpen(false); setEditingTask(null); } }} onSave={saveTask} />
      {toast && <div className={`toast toast-${toast.kind}`} role="status"><span>{toast.kind === 'success' ? <Check size={16} /> : <CircleX size={16} />}</span>{toast.message}</div>}
    </main>
  );
}
