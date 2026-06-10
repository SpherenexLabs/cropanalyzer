import { HeroBanner } from '../components/HeroBanner'
import { SummaryGrid } from '../components/SummaryGrid'

export function OverviewScreen({
  datasetMeta,
  selectedSeason,
  liveTime,
  summary,
  livePlan,
  recommendationText,
  seasonMix,
  cloudState,
  regressionModel,
}) {
  const moduleCards = [
    'Dataset upload and CSV validation',
    'Manual crop entry with live validation',
    'Linear regression profit prediction model',
    'Feature importance and sensitivity analysis',
    'LP optimization — maximize profit under constraints',
    'Scenario analysis (6 what-if conditions)',
    'Water and profit sensitivity analysis',
    'Historical Indian crop data (2019–2023)',
    'Multi-season planning (Kharif / Rabi)',
    'Firebase cloud workspace sync',
  ]

  return (
    <section className="screen-grid">
      <HeroBanner
        datasetMeta={datasetMeta}
        selectedSeason={selectedSeason}
        liveTime={liveTime}
        summary={summary}
        livePlan={livePlan}
        recommendationText={recommendationText}
        regressionModel={regressionModel}
      />

      <SummaryGrid summary={summary} datasetMeta={datasetMeta} livePlan={livePlan} regressionModel={regressionModel} />

      <section className="panel two-column-panel">
        <div>
          <div className="section-heading">
            <span className="kicker">Application features</span>
            <h2>What this dashboard covers</h2>
          </div>
          <p className="section-copy">
            Built per the KS5517 project document from Spherenex Innovation Labs. All analyses
            are driven by the data you upload — no hardcoded crop values. The regression model
            and LP optimizer recalculate instantly when any input changes.
          </p>
          <div className="module-grid">
            {moduleCards.map((module) => (
              <article key={module} className="module-card">
                <strong>{module}</strong>
              </article>
            ))}
          </div>
        </div>

        <div className="pattern-panel">
          <div className="section-heading">
            <span className="kicker">Dynamic architecture</span>
            <h2>How the system works</h2>
          </div>
          <ul className="feature-list">
            <li>CSV upload replaces the dataset; manual entry appends to it.</li>
            <li>Linear regression trains on uploaded data to reveal profit drivers.</li>
            <li>LP optimization allocates land to maximize profit within constraints.</li>
            <li>Scenario Lab tests 6 resource constraint conditions dynamically.</li>
            <li>Sensitivity analysis shows how water and profit changes affect the plan.</li>
            <li>Historical Indian crop records provide a 2019–2023 benchmark.</li>
            <li>All results update in real-time — no page reloads needed.</li>
            <li>Workspace autosaves to Firebase and falls back to localStorage.</li>
          </ul>
          <div className="pattern-detail-strip">
            <div>
              <span>Cloud status</span>
              <strong>{cloudState.label}</strong>
            </div>
            <div>
              <span>Season coverage</span>
              <strong>{seasonMix.length ? seasonMix.map(e => e.season).join(', ') : 'No data'}</strong>
            </div>
            {regressionModel && (
              <div>
                <span>Model R² score</span>
                <strong>{(regressionModel.rSquared * 100).toFixed(1)}% variance explained</strong>
              </div>
            )}
          </div>
        </div>
      </section>
    </section>
  )
}
