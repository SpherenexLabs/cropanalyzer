import { StatusBadge } from './StatusBadge'

export function AppShell({
  activeScreen,
  screens,
  onScreenChange,
  cloudState,
  seasonOptions,
  selectedSeason,
  onSeasonChange,
  onSyncNow,
  onRefreshFromCloud,
  children,
}) {
  return (
    <main className="application-shell">
      <header className="topbar panel">
        <div className="brand-block">
          <span className="brand-kicker">Smart Agriculture Studio</span>
          <h1>Crop planning, analysis, and cloud-synced optimization.</h1>
          <p>
            A dynamic planning app built from the project document with separate
            screens, reusable components, manual data entry, CSV upload, and
            Firebase workspace syncing.
          </p>
        </div>

        <div className="topbar-aside">
          <StatusBadge cloudState={cloudState} />
          <label className="topbar-season">
            <span>Planning season</span>
            <select
              value={selectedSeason}
              onChange={(event) => onSeasonChange(event.target.value)}
            >
              {seasonOptions.map((season) => (
                <option key={season} value={season}>
                  {season}
                </option>
              ))}
            </select>
          </label>
          <div className="toolbar-actions">
            <button type="button" className="ghost-button" onClick={onRefreshFromCloud}>
              Refresh cloud
            </button>
            <button type="button" className="primary-button" onClick={onSyncNow}>
              Sync now
            </button>
          </div>
        </div>
      </header>

      <nav className="screen-tabs">
        {screens.map((screen) => (
          <button
            key={screen.id}
            type="button"
            className={screen.id === activeScreen ? 'tab-button active' : 'tab-button'}
            onClick={() => onScreenChange(screen.id)}
          >
            <span>{screen.label}</span>
            <small>{screen.description}</small>
          </button>
        ))}
      </nav>

      <section className="screen-stage">{children}</section>
    </main>
  )
}
