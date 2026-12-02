'use client';

import { useShallow } from 'zustand/react/shallow';
import { ChevronDown, SlidersHorizontal, UsersRound } from 'lucide-react';
import { Avatar } from '@/components/layout/Avatar';
import { useTaskStore } from '@/stores/task-store';
import { priorityLabels, taskPriorities, type TaskPriority } from '@/types/task';

export function TaskFilters() {
  const { users, priorityFilter, assigneeFilter } = useTaskStore(useShallow((state) => ({
    users: state.users,
    priorityFilter: state.priorityFilter,
    assigneeFilter: state.assigneeFilter,
  })));
  const setPriorityFilter = useTaskStore((state) => state.setPriorityFilter);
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
      <label className="select-wrap priority-filter">
        <select
          aria-label="Filtrer par priorité"
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value as TaskPriority | 'ALL')}
        >
          <option value="ALL">Toutes les priorités</option>
          {taskPriorities.map((priority) => <option value={priority} key={priority}>{priorityLabels[priority]}</option>)}
        </select>
        <ChevronDown size={14} className="select-chevron" />
      </label>
    </>
  );
}
