'use client';

import { Bell, ChevronDown, Plus, Search, X } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { Avatar } from './Avatar';
import { TaskFilters } from '@/components/filters/TaskFilters';
import { useTaskStore } from '@/stores/task-store';

type HeaderProps = {
  activeTaskCount: number;
  completedTaskCount: number;
  completionPercent: number;
  onCreate: () => void;
};

export function Header({ activeTaskCount, completedTaskCount, completionPercent, onCreate }: HeaderProps) {
  const { search, users } = useTaskStore(useShallow((state) => ({ search: state.search, users: state.users })));
  const setSearch = useTaskStore((state) => state.setSearch);

  return (
    <header className="top-header">
      <div className="breadcrumb"><span>Projets</span><span className="breadcrumb-slash">/</span><strong>Tableau de bord</strong></div>
      <div className="header-actions">
        <button className="icon-button notification-button" type="button" aria-label="Notifications"><Bell size={18} /><i /></button>
        <span className="header-divider" />
        {users[0] && <Avatar user={users[0]} size="small" />}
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
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          {search && <button type="button" aria-label="Effacer la recherche" onClick={() => setSearch('')}><X size={15} /></button>}
          {!search && <kbd>⌘ K</kbd>}
        </label>
        <TaskFilters />
        <span className="toolbar-grow" />
        <div className="team-avatars" aria-label="Membres de l’équipe">
          {users.slice(0, 4).map((user) => <Avatar key={user.id} user={user} size="small" />)}
          <span className="team-more">+2</span>
        </div>
      </div>
    </header>
  );
}
