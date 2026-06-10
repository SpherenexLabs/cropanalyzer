import { compactFormatter } from '../utils/formatters'

const chartSeries = [
  { key: 'Profit_per_acre', label: 'Profit per acre' },
  { key: 'Land_requirement', label: 'Land requirement' },
  { key: 'Water_requirement', label: 'Water requirement' },
  { key: 'Budget_requirement', label: 'Budget requirement' },
  { key: 'Labor_requirement', label: 'Labor requirement' },
  { key: 'Fertilizer_requirement', label: 'Fertilizer requirement' },
  { key: 'Carbon_emission', label: 'Carbon emission' },
]

export function MetricChartsPanel({ dataset, livePlan }) {
  const allocationPeak = Math.max(...livePlan.allocations.map((item) => item.area), 1)

  return (
    <section className="panel">
      <div className="section-heading">
        <span className="kicker">Visual analysis</span>
        <h2>Crop-wise metric charts and optimized allocation</h2>
      </div>

      <div className="metric-chart-grid">
        {chartSeries.map((series) => {
          const peak = Math.max(...dataset.map((crop) => crop[series.key]), 1)

          return (
            <article key={series.key} className="metric-panel">
              <h3>{series.label}</h3>
              <div className="bar-list">
                {dataset.length ? (
                  dataset.map((crop) => (
                    <div key={`${series.key}-${crop.Crop}-${crop.Season}`} className="bar-row">
                      <div className="bar-copy">
                        <span>{crop.Crop}</span>
                        <strong>{compactFormatter.format(crop[series.key])}</strong>
                      </div>
                      <div className="meter-track" aria-hidden="true">
                        <span
                          style={{ width: `${(crop[series.key] / peak) * 100}%` }}
                        ></span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="empty-note">No crop dataset is loaded yet.</p>
                )}
              </div>
            </article>
          )
        })}

        <article className="metric-panel">
          <h3>Optimized land allocation</h3>
          <div className="bar-list">
            {livePlan.allocations.length ? (
              livePlan.allocations.map((entry) => (
                <div
                  key={`${entry.crop.Crop}-${entry.crop.Season}`}
                  className="bar-row"
                >
                  <div className="bar-copy">
                    <span>{entry.crop.Crop}</span>
                    <strong>{entry.area} acres</strong>
                  </div>
                  <div className="meter-track" aria-hidden="true">
                    <span
                      style={{ width: `${(entry.area / allocationPeak) * 100}%` }}
                    ></span>
                  </div>
                </div>
              ))
            ) : (
              <p className="empty-note">No optimized allocation is available yet.</p>
            )}
          </div>
        </article>
      </div>
    </section>
  )
}
