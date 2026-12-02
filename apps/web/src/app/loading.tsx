export default function Loading() {
  return (
    <main className="app-shell">
      <div className="main-panel">
        <div className="board-empty" role="status">
          <span className="board-empty-icon">…</span>
          <h2>Chargement du tableau</h2>
          <p>Récupération des tâches et des utilisateurs…</p>
        </div>
      </div>
    </main>
  );
}
