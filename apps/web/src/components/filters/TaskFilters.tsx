'use client';

import { useShallow } from 'zustand/react/shallow';
import { ChevronDown, SlidersHorizontal, UsersRound } from 'lucide-react';
import { Avatar } from '@/components/layout/Avatar';
import { useTaskStore } from '@/stores/task-store';
import type { TaskStatus } from '@/types/task';

export function TaskFilters() {
  const { users, statusFilter, assigneeFilter } = useTaskStore(useShallow((state) => ({
    users: state.users,
    statusFilter: state.statusFilter,
    assigneeFilter: state.assigneeFilter,
  })));
  const setStatusFilter = useTaskStore((state) => state.setStatusFilter);
  const setAssigneeFilter = useTaskStore((state) => state.setAssigneeFilter);
  const selectedUser = users.find((user) => String(user.id) === assigneeFilter);

  return (
    <>
      <span className="toolbar-divider" />
      <div className="filter-control"><SlidersHorizontal size={16} /><span className="filter-label">Filtres</span></div>
      <label className="select-wrap assignee-filter">
        {selectedUser ? <Avatar user={selectedUser} size="small" /> : <span className="select-all-icon"><UsersRound size={16} /></span>}
        <select
          aria-label="Filtrer par personne assignée"
          value={assigneeFilter}
          onChange={(event) => setAssigneeFilter(event.target.value === 'ALL' ? 'ALL' : event.target.value)}
        >
          <option value="ALL">Toute l’équipe</option>
          {users.map((user) => <option value={user.id} key={user.id}>{user.name}</option>)}
        </select>
        <ChevronDown size={14} className="select-chevron" />
      </label>
      <label className="select-wrap status-filter">
        <select
          aria-label="Filtrer par statut"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value as TaskStatus | 'ALL')}
        >
          <option value="ALL">Tous les statuts</option>
          <option value="TODO">À faire</option>
          <option value="IN_PROGRESS">En cours</option>
          <option value="DONE">Terminé</option>
        </select>
        <ChevronDown size={14} className="select-chevron" />
      </label>
    </>
  );
}
