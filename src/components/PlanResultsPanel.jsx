import { currencyFormatter, formatValue, numberFormatter } from '../utils/formatters'

export function PlanResultsPanel({
  livePlan,
  dataset,
  recommendationText,
  resources,
  resourceMeta,
}) {
  const allocationLookup = new Map(
    livePlan.allocations.map((entry) => [
      `${entry.crop.Crop}::${entry.crop.Season}`.toLowerCase(),
      entry,
    ]),
  )
  const planRows = dataset.map((crop) => {
    const allocation =
      allocationLookup.get(`${crop.Crop}::${crop.Season}`.toLowerCase()) ?? null

    return {
      crop,
      area: allocation?.area ?? 0,
      profit: allocation?.profit ?? 0,
      isSelected: Boolean(allocation?.area),
    }
  })

  return (
    <section className="panel">
      <div className="section-heading">
        <span className="kicker">Live optimization</span>
        <h2>Dynamic crop allocation plan</h2>
      </div>

      <p className="section-copy" style={{ marginBottom: 18 }}>
        Showing all {numberFormatter.format(dataset.length)} active crop rows.{' '}
        {numberFormatter.format(livePlan.allocations.length)} received land in the current plan.
        Crops with `0 acres` were not selected by the optimizer, but their dataset values still
        appear below.
      </p>

      <div className="plan-layout">
        <div className="allocation-table-wrap">
          <table className="allocation-table">
            <thead>
              <tr>
                <th>Crop</th>
                <th>Season</th>
                <th>Dataset profit / acre</th>
                <th>Allocated land</th>
                <th>Optimized profit</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {planRows.length ? (
                planRows.map((entry) => (
                  <tr key={`${entry.crop.Crop}-${entry.crop.Season}`}>
                    <td>{entry.crop.Crop}</td>
                    <td>{entry.crop.Season}</td>
                    <td>{currencyFormatter.format(entry.crop.Profit_per_acre)}</td>
                    <td>{numberFormatter.format(entry.area)} acres</td>
                    <td>{currencyFormatter.format(entry.profit)}</td>
                    <td>{entry.isSelected ? 'Selected' : 'Not selected'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="empty-row">
                    No feasible allocation under the current constraints.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="plan-aside">
          <div className="profit-card">
            <span>Total optimized profit</span>
            <strong>{currencyFormatter.format(livePlan.totalProfit)}</strong>
            <p>{recommendationText}</p>
          </div>

          <div className="resource-meters">
            {resourceMeta.map((resource) => {
              const used = livePlan.used[resource.key]
              const total = resources[resource.key]
              const percent = total > 0 ? Math.min((used / total) * 100, 100) : 0

              return (
                <div key={resource.key} className="meter-card">
                  <div className="meter-copy">
                    <span>{resource.label}</span>
                    <strong>{formatValue(used, resource.unit)}</strong>
                  </div>
                  <div className="meter-track" aria-hidden="true">
                    <span style={{ width: `${percent}%` }}></span>
                  </div>
                  <small>
                    {formatValue(used, resource.unit)} used of{' '}
                    {formatValue(total, resource.unit)}
                  </small>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
