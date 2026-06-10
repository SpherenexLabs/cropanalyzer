import { currencyFormatter } from '../utils/formatters'

export function ScenarioCards({ scenarios, resourceMeta }) {
  function getResourceLabel(key) {
    return resourceMeta.find((resource) => resource.key === key)?.label ?? key
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <span className="kicker">Scenario testing</span>
        <h2>Resource what-if comparisons</h2>
      </div>

      <div className="scenario-grid">
        {scenarios.map((scenario) => (
          <article key={scenario.title} className="scenario-card">
            <span>{scenario.title}</span>
            <strong>{currencyFormatter.format(scenario.result.totalProfit)}</strong>
            <p>{scenario.description}</p>
            <small>
              Tightest constraint:{' '}
              {getResourceLabel(scenario.result.limitingResourceKey)}
            </small>
          </article>
        ))}
      </div>
    </section>
  )
}
