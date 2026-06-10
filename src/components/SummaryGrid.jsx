import { currencyFormatter, numberFormatter } from '../utils/formatters'
import { getModelQuality } from '../utils/regression'

export function SummaryGrid({ summary, datasetMeta, livePlan, regressionModel }) {
  const modelQuality = regressionModel ? getModelQuality(regressionModel.rSquared) : null
  const topDriver = regressionModel?.featureCoefficients?.[0]

  const cards = [
    {
      label: 'Data upload and validation',
      value: `${datasetMeta.validRows} valid crop rows`,
      description:
        'Checks required columns, duplicate crop-season entries, and invalid numeric values before planning.',
    },
    {
      label: 'Linear regression model',
      value: regressionModel
        ? `R² = ${(regressionModel.rSquared).toFixed(3)} — ${modelQuality?.label}`
        : 'Not yet trained',
      description: regressionModel
        ? `Top profit driver: ${topDriver?.label} (${topDriver?.importancePercent?.toFixed(1)}% importance, ${topDriver?.direction} effect).`
        : 'Upload or enter at least 3 crop rows to train the multivariate linear regression model.',
    },
    {
      label: 'LP optimizer',
      value: `${livePlan.allocations.length} recommended allocations`,
      description:
        'Recomputes the optimal crop allocation plan instantly whenever crop data, season, or resource values change.',
    },
    {
      label: 'Carbon and sustainability',
      value: `${numberFormatter.format(summary.averageCarbon)} avg carbon`,
      description:
        'Tracks carbon emission per acre alongside profit and resource consumption in every plan.',
    },
  ]

  return (
    <section className="panel">
      <div className="section-heading">
        <span className="kicker">Dashboard contents</span>
        <h2>Live analysis summary</h2>
      </div>

      <div className="summary-grid">
        {cards.map((card) => (
          <article key={card.label} className="summary-card">
            <span>{card.label}</span>
            <strong>{card.value}</strong>
            <p>{card.description}</p>
          </article>
        ))}
      </div>

      <div className="insight-strip">
        <div>
          <span>Average profit per acre</span>
          <strong>{currencyFormatter.format(summary.averageProfit)}</strong>
        </div>
        <div>
          <span>Average water demand</span>
          <strong>{numberFormatter.format(summary.averageWater)} units</strong>
        </div>
        <div>
          <span>Average carbon impact</span>
          <strong>{numberFormatter.format(summary.averageCarbon)} points</strong>
        </div>
        <div>
          <span>Best water efficiency</span>
          <strong>{summary.mostEfficientCrop?.Crop ?? 'N/A'}</strong>
        </div>
      </div>
    </section>
  )
}
