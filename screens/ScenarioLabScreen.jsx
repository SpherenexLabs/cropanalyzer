import { ScenarioCards } from '../components/ScenarioCards'
import { SensitivityPanel } from '../components/SensitivityPanel'
import { currencyFormatter } from '../utils/formatters'
import { getModelQuality } from '../utils/regression'

function RegressionInsightCard({ regressionModel }) {
  if (!regressionModel) {
    return (
      <section className="panel reg-insight-card">
        <div className="section-heading">
          <span className="kicker">Regression insights</span>
          <h2>Model-based sensitivity</h2>
        </div>
        <p className="section-copy">
          Upload or enter at least 3 crop rows in Planning Studio to see regression-based
          feature sensitivity alongside the LP scenario results.
        </p>
      </section>
    )
  }

  const quality = getModelQuality(regressionModel.rSquared)
  const topFeature = regressionModel.featureCoefficients[0]
  const topSens = regressionModel.featureSensitivity?.[0]

  return (
    <section className="panel reg-insight-card">
      <div className="reg-header">
        <div className="section-heading" style={{ marginBottom: 0 }}>
          <span className="kicker">Regression insights</span>
          <h2>Model-based feature sensitivity</h2>
        </div>
        <div
          className="reg-quality-badge"
          style={{ background: quality.bg, color: quality.color, borderColor: quality.color + '40' }}
        >
          <strong>R² = {regressionModel.rSquared.toFixed(3)}</strong>
          <span>{quality.label}</span>
        </div>
      </div>

      <p className="section-copy" style={{ marginBottom: 16 }}>
        The regression model identifies <strong>{topFeature?.label}</strong> as the strongest
        predictor of crop profit ({topFeature?.importancePercent?.toFixed(1)}% of model weight,{' '}
        <span className={`direction-tag direction-${topFeature?.direction}`} style={{ display: 'inline' }}>
          {topFeature?.direction === 'positive' ? '▲ positive' : '▼ negative'} effect
        </span>
        ). The bars below show all five features ranked by how much they drive profit predictions.
      </p>

      {/* All feature importances */}
      <div className="reg-importance-list" style={{ marginBottom: 20 }}>
        {regressionModel.featureCoefficients.map((fc, i) => (
          <div key={fc.key} className="reg-importance-row">
            <div className="reg-importance-meta">
              <span className="reg-rank">#{i + 1}</span>
              <span className="reg-feat-label">{fc.label}</span>
              <span className={`direction-tag direction-${fc.direction}`}>
                {fc.direction === 'positive' ? '▲' : '▼'}
              </span>
              <span className="reg-feat-pct">{fc.importancePercent.toFixed(1)}%</span>
            </div>
            <div className="reg-importance-track">
              <div
                className="reg-importance-fill"
                style={{
                  width: `${fc.importancePercent}%`,
                  background: fc.direction === 'positive'
                    ? 'linear-gradient(90deg, #3d8f49, #79b457)'
                    : 'linear-gradient(90deg, #c05030, #e07050)',
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Top feature sensitivity chart */}
      {topSens && (
        <>
          <h3 style={{ marginBottom: 8, fontSize: '1rem' }}>
            Sensitivity: predicted profit as <em>{topSens.label}</em> varies ±20%
          </h3>
          <div className="reg-sensitivity-grid" style={{ gridTemplateColumns: '1fr' }}>
            <div className="reg-sens-card">
              <div className="reg-sens-bars">
                {topSens.points.map(p => {
                  const base = topSens.points.find(x => x.ratio === 100)?.avgPredicted ?? 1
                  const changePct = base > 0 ? ((p.avgPredicted - base) / base) * 100 : 0
                  const peak = Math.max(...topSens.points.map(x => x.avgPredicted), 1)
                  return (
                    <div key={p.ratio} className="reg-sens-row">
                      <span className="reg-sens-label">{p.label} of requirement</span>
                      <div className="reg-sens-track">
                        <div
                          className="reg-sens-fill"
                          style={{ width: `${(p.avgPredicted / peak) * 100}%` }}
                        />
                      </div>
                      <span className="reg-sens-profit">{currencyFormatter.format(Math.round(p.avgPredicted))}</span>
                      <span className="reg-sens-val" style={{ color: changePct >= 0 ? '#2d7a38' : '#b83228' }}>
                        {changePct >= 0 ? '+' : ''}{changePct.toFixed(1)}%
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
          <p className="section-copy" style={{ marginTop: 8, fontSize: '0.87rem' }}>
            Note: these are regression model predictions showing how the average predicted profit
            changes when resource requirements scale. The LP Scenario Cards above use actual resource
            limits to compute the full optimal allocation.
          </p>
        </>
      )}
    </section>
  )
}

export function ScenarioLabScreen({
  scenarios,
  waterSensitivity,
  profitSensitivity,
  highestWaterSensitivityProfit,
  highestProfitSensitivityProfit,
  resourceMeta,
  regressionModel,
}) {
  return (
    <section className="analysis-grid">
      <div className="full-span">
        <ScenarioCards scenarios={scenarios} resourceMeta={resourceMeta} />
      </div>

      <SensitivityPanel
        title="Water sensitivity (LP)"
        subtitle="LP optimal profit as water availability moves from 120% down to 40% of the current limit."
        sensitivity={waterSensitivity}
        highestSensitivityProfit={highestWaterSensitivityProfit}
      />
      <SensitivityPanel
        title="Profit sensitivity (LP)"
        subtitle="LP optimizer response when crop profit levels rise or fall across the dataset."
        sensitivity={profitSensitivity}
        highestSensitivityProfit={highestProfitSensitivityProfit}
      />

      <div className="full-span">
        <RegressionInsightCard regressionModel={regressionModel} />
      </div>
    </section>
  )
}
