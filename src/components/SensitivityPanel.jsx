import { currencyFormatter } from '../utils/formatters'

export function SensitivityPanel({
  title,
  subtitle,
  sensitivity,
  highestSensitivityProfit,
}) {
  return (
    <section className="panel">
      <div className="section-heading">
        <span className="kicker">Sensitivity analysis</span>
        <h2>{title}</h2>
      </div>
      <p className="section-copy">{subtitle}</p>

      <div className="sensitivity-list">
        {sensitivity.map((entry) => (
          <div key={entry.label} className="sensitivity-row">
            <div className="sensitivity-copy">
              <span>{entry.label}</span>
              <strong>{currencyFormatter.format(entry.profit)}</strong>
            </div>
            <div className="meter-track" aria-hidden="true">
              <span
                style={{
                  width: `${(entry.profit / highestSensitivityProfit) * 100}%`,
                }}
              ></span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
