export function StatusBadge({ cloudState }) {
  return (
    <div className={`status-badge status-${cloudState.status}`}>
      <span className="status-dot" aria-hidden="true"></span>
      <div>
        <strong>{cloudState.label}</strong>
        <small>
          {cloudState.lastSyncedAt
            ? `Last synced ${new Date(cloudState.lastSyncedAt).toLocaleString('en-IN')}`
            : 'No completed sync recorded yet'}
        </small>
      </div>
    </div>
  )
}
