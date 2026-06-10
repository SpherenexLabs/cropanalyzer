import { currencyFormatter } from '../utils/formatters'

export function AnalysisHistoryPanel({ analysisHistory }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <span className="kicker">Workspace history</span>
        <h2>Previous uploads and live analysis changes</h2>
      </div>

      {analysisHistory.length ? (
        <div className="scenario-grid">
          {analysisHistory.map((entry) => (
            <article key={entry.id} className="scenario-card">
              <span>{entry.trigger}</span>
              <strong>{currencyFormatter.format(entry.totalProfit)}</strong>
              <p>{entry.recommendation}</p>
              <small>
                {entry.source} | {entry.totalCrops} crops | {entry.season} | {entry.bestCrop}
              </small>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-note">
          Uploading a new CSV keeps the latest file as the live dataset and stores the replaced
          dataset here. Manual crop updates can also appear here as separate history entries.
        </p>
      )}
    </section>
  )
}
