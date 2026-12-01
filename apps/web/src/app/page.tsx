'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, CircleX } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { KanbanBoard } from '@/components/kanban/KanbanBoard';
import { TaskModal } from '@/components/tasks/TaskModal';
import { initialTasks, users } from '@/lib/mock-data';
import type { Task, TaskFilters, TaskStatus } from '@/types/task';

type Toast = { kind: 'success' | 'error'; message: string };

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [filters, setFilters] = useState<TaskFilters>({ search: '', status: 'ALL', assigneeId: 'ALL' });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [newTaskStatus, setNewTaskStatus] = useState<TaskStatus>('TODO');
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visibleTasks = useMemo(() => {
    const search = filters.search.trim().toLocaleLowerCase('fr');
    return tasks.filter((task) => {
      const matchesSearch = !search || task.title.toLocaleLowerCase('fr').includes(search);
      const matchesStatus = filters.status === 'ALL' || task.status === filters.status;
      const matchesAssignee = filters.assigneeId === 'ALL' || task.assigneeId === filters.assigneeId;
      return matchesSearch && matchesStatus && matchesAssignee;
    });
  }, [filters, tasks]);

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
      setTasks((current) => current.map((task) => task.id === id ? { ...task, ...values } : task));
      notify('La tâche a bien été mise à jour.');
    } else {
      const created: Task = { ...values, id: Date.now(), createdAt: new Date().toISOString() };
      setTasks((current) => [created, ...current]);
      notify('La tâche a bien été créée.');
    }
    setModalOpen(false);
    setEditingTask(null);
  }

  function deleteTask(task: Task) {
    setTasks((current) => current.filter((item) => item.id !== task.id));
    notify(`« ${task.title} » a été supprimée.`);
  }

  const activeTaskCount = tasks.filter((task) => task.status !== 'DONE').length;
  const completedTaskCount = tasks.filter((task) => task.status === 'DONE').length;

  return (
    <main className="app-shell">
      <div className="main-panel">
        <Header
          filters={filters}
          users={users}
          activeTaskCount={activeTaskCount}
          completedTaskCount={completedTaskCount}
          completionPercent={tasks.length ? Math.round((completedTaskCount / tasks.length) * 100) : 0}
          onFiltersChange={setFilters}
          onCreate={() => openCreate()}
        />
        <KanbanBoard
          tasks={visibleTasks}
          onCreate={openCreate}
          onEdit={openEdit}
          onDelete={deleteTask}
          hasActiveFilters={Boolean(filters.search || filters.status !== 'ALL' || filters.assigneeId !== 'ALL')}
        />
        <footer className="page-footer"><span>© 2026 TaskFlow</span><span className="footer-status"><i /> Tout est à jour</span><span>Fait avec soin pour votre équipe</span></footer>
      </div>
      <TaskModal open={modalOpen} task={editingTask} initialStatus={newTaskStatus} onClose={() => { setModalOpen(false); setEditingTask(null); }} onSave={saveTask} />
      {toast && <div className={`toast toast-${toast.kind}`} role="status"><span>{toast.kind === 'success' ? <Check size={16} /> : <CircleX size={16} />}</span>{toast.message}</div>}
    </main>
  );
}
