import { currencyFormatter, numberFormatter } from '../utils/formatters'
import { getModelQuality } from '../utils/regression'

function DirectionTag({ direction }) {
  return (
    <span
      className={`direction-tag direction-${direction}`}
      title={direction === 'positive' ? 'Higher values correlate with higher profit' : 'Higher values correlate with lower profit'}
    >
      {direction === 'positive' ? '▲ positive' : '▼ negative'}
    </span>
  )
}

export function RegressionPanel({ model }) {
  if (!model) {
    return (
      <section className="panel regression-panel">
        <div className="section-heading">
          <span className="kicker">Linear regression model</span>
          <h2>Profit prediction model</h2>
        </div>
        <p className="section-copy reg-empty-note">
          Upload or enter at least 3 crop rows to train the regression model. The model uses
          Water, Budget, Labor, Fertilizer, and Carbon values to predict and explain crop profit.
        </p>
      </section>
    )
  }

  const quality = getModelQuality(model.rSquared)
  const rPct = Math.round(model.rSquared * 100)
  const peakImportance = Math.max(...model.featureCoefficients.map(f => f.importancePercent), 1)

  return (
    <section className="panel regression-panel">
      <div className="reg-header">
        <div className="section-heading" style={{ marginBottom: 0 }}>
          <span className="kicker">Linear regression model</span>
          <h2>Profit prediction model</h2>
        </div>
        <div
          className="reg-quality-badge"
          style={{ background: quality.bg, color: quality.color, borderColor: quality.color + '40' }}
        >
          <strong>R² = {(model.rSquared).toFixed(3)}</strong>
          <span>{quality.label}</span>
        </div>
      </div>

      <p className="section-copy" style={{ marginBottom: 20 }}>
        Trained on <strong>{model.sampleSize}</strong> crop rows using multivariate linear regression
        (normal equation). Explains <strong>{rPct}%</strong> of profit variance in the uploaded
        dataset. Features: Water, Budget, Labor, Fertilizer, Carbon → Target: Profit per acre.
      </p>

      <div className="reg-grid">

        {/* Feature importance */}
        <div className="reg-block">
          <h3 className="reg-block-title">Feature importance</h3>
          <p className="reg-block-sub">Ranked by absolute normalized coefficient — how strongly each input drives predicted profit.</p>
          <div className="reg-importance-list">
            {model.featureCoefficients.map((fc, rank) => (
              <div key={fc.key} className="reg-importance-row">
                <div className="reg-importance-meta">
                  <span className="reg-rank">#{rank + 1}</span>
                  <span className="reg-feat-label">{fc.label}</span>
                  <DirectionTag direction={fc.direction} />
                  <span className="reg-feat-pct">{fc.importancePercent.toFixed(1)}%</span>
                </div>
                <div className="reg-importance-track">
                  <div
                    className="reg-importance-fill"
                    style={{
                      width: `${(fc.importancePercent / peakImportance) * 100}%`,
                      background: fc.direction === 'positive'
                        ? 'linear-gradient(90deg, #3d8f49, #79b457)'
                        : 'linear-gradient(90deg, #c05030, #e07050)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Predicted vs actual */}
        <div className="reg-block">
          <h3 className="reg-block-title">Predicted vs actual profit</h3>
          <p className="reg-block-sub">Model predictions for each crop in the current dataset.</p>
          <div className="reg-prediction-table-wrap">
            <table className="reg-prediction-table">
              <thead>
                <tr>
                  <th>Crop</th>
                  <th>Season</th>
                  <th>Actual</th>
                  <th>Predicted</th>
                  <th>Error</th>
                </tr>
              </thead>
              <tbody>
                {model.predictions.map(p => (
                  <tr key={`${p.crop}-${p.season}`}>
                    <td>{p.crop}</td>
                    <td>
                      <span className={`season-chip season-${p.season?.toLowerCase()}`}>
                        {p.season}
                      </span>
                    </td>
                    <td>{currencyFormatter.format(p.actual)}</td>
                    <td>{currencyFormatter.format(p.predicted)}</td>
                    <td>
                      <span
                        className="error-tag"
                        style={{ color: Math.abs(p.errorPct) > 15 ? '#b83228' : Math.abs(p.errorPct) > 5 ? '#9a6c00' : '#2d7a38' }}
                      >
                        {p.errorPct >= 0 ? '+' : ''}{p.errorPct.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Regression-based feature sensitivity */}
      <div className="reg-sensitivity-section">
        <h3 className="reg-block-title">Regression sensitivity — how each feature affects predicted profit</h3>
        <p className="reg-block-sub">
          Predicted average profit when each feature requirement is scaled from 80% to 120% of its current value,
          holding all other features constant. Derived directly from the trained regression model.
        </p>
        <div className="reg-sensitivity-grid">
          {model.featureSensitivity.slice(0, 3).map(fs => {
            const profits = fs.points.map(p => p.avgPredicted)
            const peak = Math.max(...profits, 1)
            const base = fs.points.find(p => p.ratio === 100)?.avgPredicted ?? peak
            return (
              <div key={fs.key} className="reg-sens-card">
                <div className="reg-sens-head">
                  <strong>{fs.label}</strong>
                  <DirectionTag direction={fs.direction} />
                </div>
                <div className="reg-sens-bars">
                  {fs.points.map(p => {
                    const changePct = base > 0 ? ((p.avgPredicted - base) / base) * 100 : 0
                    return (
                      <div key={p.ratio} className="reg-sens-row">
                        <span className="reg-sens-label">{p.label}</span>
                        <div className="reg-sens-track">
                          <div
                            className="reg-sens-fill"
                            style={{ width: `${(p.avgPredicted / peak) * 100}%` }}
                          />
                        </div>
                        <span className="reg-sens-val">
                          {changePct >= 0 ? '+' : ''}{changePct.toFixed(1)}%
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
