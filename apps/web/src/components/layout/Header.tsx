'use client';

import { Bell, ChevronDown, Plus, Search, SlidersHorizontal, UsersRound, X } from 'lucide-react';
import type { TaskFilters, User } from '@/types/task';
import { Avatar } from './Avatar';

type HeaderProps = {
  filters: TaskFilters;
  users: User[];
  activeTaskCount: number;
  completedTaskCount: number;
  completionPercent: number;
  onFiltersChange: (filters: TaskFilters) => void;
  onCreate: () => void;
};

export function Header({ filters, users, activeTaskCount, completedTaskCount, completionPercent, onFiltersChange, onCreate }: HeaderProps) {
  const selectedUser = users.find((user) => user.id === filters.assigneeId);

  return (
    <header className="top-header">
      <div className="breadcrumb"><span>Projets</span><span className="breadcrumb-slash">/</span><strong>Tableau de bord</strong></div>
      <div className="header-actions">
        <button className="icon-button notification-button" type="button" aria-label="Notifications"><Bell size={18} /><i /></button>
        <span className="header-divider" />
        <Avatar user={users[0]} size="small" />
        <ChevronDown className="header-chevron" size={15} />
      </div>
      <div className="page-heading">
        <div>
          <div className="heading-eyebrow"><span className="project-dot dot-coral" />PROJET <span className="heading-separator">·</span> REFONTE DU SITE</div>
          <h1>Tableau de bord</h1>
          <p>Gérez et suivez l’avancement de vos tâches.</p>
        </div>
        <div className="heading-side">
          <section className="heading-summary" aria-label="Résumé du projet">
            <span className="heading-summary-label">RÉSUMÉ DU PROJET</span>
            <div className="heading-stat"><strong>{activeTaskCount}</strong><span>Tâches actives</span></div>
            <span className="heading-summary-divider" />
            <div className="heading-stat"><strong>{completedTaskCount}</strong><span>Terminées</span></div>
            <span className="heading-summary-divider" />
            <div className="heading-progress">
              <div><span>Progression</span><strong>{completionPercent}%</strong></div>
              <span className="heading-progress-track"><i style={{ width: `${completionPercent}%` }} /></span>
            </div>
          </section>
          <button className="primary-button heading-create" type="button" onClick={onCreate}><Plus size={17} /> Nouvelle tâche</button>
        </div>
      </div>

      <div className="toolbar">
        <label className="search-control">
          <Search size={17} />
          <input
            id="task-search"
            type="search"
            placeholder="Rechercher une tâche..."
            value={filters.search}
            onChange={(event) => onFiltersChange({ ...filters, search: event.target.value })}
          />
          {filters.search && <button type="button" aria-label="Effacer la recherche" onClick={() => onFiltersChange({ ...filters, search: '' })}><X size={15} /></button>}
          {!filters.search && <kbd>⌘ K</kbd>}
        </label>
        <span className="toolbar-divider" />
        <div className="filter-control"><SlidersHorizontal size={16} /><span className="filter-label">Filtres</span></div>
        <label className="select-wrap assignee-filter">
          {selectedUser ? <Avatar user={selectedUser} size="small" /> : <span className="select-all-icon"><UsersRound size={16} /></span>}
          <select
            aria-label="Filtrer par personne assignée"
            value={filters.assigneeId}
            onChange={(event) => onFiltersChange({ ...filters, assigneeId: event.target.value === 'ALL' ? 'ALL' : Number(event.target.value) })}
          >
            <option value="ALL">Toute l’équipe</option>
            {users.map((user) => <option value={user.id} key={user.id}>{user.name}</option>)}
          </select>
          <ChevronDown size={14} className="select-chevron" />
        </label>
        <label className="select-wrap status-filter">
          <select
            aria-label="Filtrer par statut"
            value={filters.status}
            onChange={(event) => onFiltersChange({ ...filters, status: event.target.value as TaskFilters['status'] })}
          >
            <option value="ALL">Tous les statuts</option>
            <option value="TODO">À faire</option>
            <option value="IN_PROGRESS">En cours</option>
            <option value="DONE">Terminé</option>
          </select>
          <ChevronDown size={14} className="select-chevron" />
        </label>
        <span className="toolbar-grow" />
        <div className="team-avatars" aria-label="Membres de l’équipe">
          {users.slice(0, 4).map((user) => <Avatar key={user.id} user={user} size="small" />)}
          <span className="team-more">+2</span>
        </div>
      </div>
    </header>
  );
}
