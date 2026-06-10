import { compactFormatter, currencyFormatter } from '../utils/formatters'
import { getModelQuality } from '../utils/regression'

export function HeroBanner({
  datasetMeta,
  selectedSeason,
  liveTime,
  livePlan,
  summary,
  recommendationText,
  regressionModel,
}) {
  const modelQuality = regressionModel ? getModelQuality(regressionModel.rSquared) : null
  const topDriver = regressionModel?.featureCoefficients?.[0]

  return (
    <section className="hero-banner panel">
      <div className="hero-copy">
        <div className="eyebrow">
          <span className="pulse" aria-hidden="true"></span>
          Smart Agricultural Crop Planning
        </div>
        <h2>Data analysis, linear regression &amp; LP optimization.</h2>
        <p className="hero-text">
          Upload your crop dataset to train a multivariate linear regression model and run
          Linear Programming optimization. The dashboard dynamically recalculates all analyses,
          scenario comparisons, and regression predictions whenever inputs change.
        </p>

        <div className="hero-summary">
          <div className="mini-stat">
            <span>Dataset source</span>
            <strong>{datasetMeta.source}</strong>
          </div>
          <div className="mini-stat">
            <span>Planning season</span>
            <strong>{selectedSeason}</strong>
          </div>
          <div className="mini-stat">
            <span>Last updated</span>
            <strong>{liveTime.toLocaleTimeString('en-IN')}</strong>
          </div>
        </div>

        {/* Regression model summary bar */}
        {regressionModel ? (
          <div
            className="hero-model-bar"
            style={{ background: modelQuality.bg, borderColor: modelQuality.color + '40' }}
          >
            <div className="hero-model-left">
              <span className="hero-model-label">Regression model active</span>
              <strong style={{ color: modelQuality.color }}>
                R² = {(regressionModel.rSquared).toFixed(3)} — {modelQuality.label}
              </strong>
            </div>
            <div className="hero-model-divider" />
            <div className="hero-model-right">
              <span>Top profit driver</span>
              <strong>{topDriver?.label ?? 'N/A'}</strong>
              <span className={`direction-tag direction-${topDriver?.direction}`} style={{ fontSize: '0.78rem' }}>
                {topDriver?.direction === 'positive' ? '▲ positive' : '▼ negative'}
              </span>
            </div>
            <div className="hero-model-divider" />
            <div className="hero-model-right">
              <span>Trained on</span>
              <strong>{regressionModel.sampleSize} crop rows</strong>
            </div>
          </div>
        ) : (
          <div className="hero-model-bar hero-model-bar--empty">
            <span>Regression model not yet trained — upload or enter at least 3 crop rows.</span>
          </div>
        )}
      </div>

      <div className="hero-spotlight">
        <div className="spotlight-card">
          <span className="spotlight-label">Live LP recommendation</span>
          <strong>{recommendationText}</strong>
          <p>{livePlan.note}</p>
        </div>

        <div className="spotlight-grid">
          <div className="spot-chip">
            <span>Optimized profit</span>
            <strong>{currencyFormatter.format(livePlan.totalProfit)}</strong>
          </div>
          <div className="spot-chip">
            <span>Water used</span>
            <strong>{compactFormatter.format(livePlan.used.water)}</strong>
          </div>
          <div className="spot-chip">
            <span>Best profit crop</span>
            <strong>{summary.bestProfitCrop?.Crop ?? 'N/A'}</strong>
          </div>
          <div className="spot-chip">
            <span>Valid crop rows</span>
            <strong>{datasetMeta.validRows}</strong>
          </div>
        </div>
      </div>
    </section>
  )
}
