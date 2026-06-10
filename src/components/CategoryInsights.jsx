export function CategoryInsights({ categoryTotals, seasonMix }) {
  const groups = [
    { label: 'Profit band', values: categoryTotals.profit },
    { label: 'Water band', values: categoryTotals.water },
    { label: 'Budget band', values: categoryTotals.budget },
    { label: 'Carbon band', values: categoryTotals.carbon },
  ]

  return (
    <section className="panel">
      <div className="section-heading">
        <span className="kicker">Analysis</span>
        <h2>Crop categories and season mix</h2>
      </div>

      <div className="category-grid">
        {groups.map((group) => (
          <article key={group.label} className="category-card">
            <h3>{group.label}</h3>
            <div className="category-list">
              {Object.entries(group.values).length ? (
                Object.entries(group.values).map(([label, count]) => (
                  <div key={label} className="category-pill">
                    <span>{label}</span>
                    <strong>{count}</strong>
                  </div>
                ))
              ) : (
                <p className="empty-note">No live category data available.</p>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="season-mix">
        {seasonMix.length ? (
          seasonMix.map((entry) => (
            <div key={entry.season} className="season-bar">
              <div className="season-copy">
                <span>{entry.season}</span>
                <strong>{entry.count} crops</strong>
              </div>
              <div className="meter-track" aria-hidden="true">
                <span style={{ width: `${entry.share}%` }}></span>
              </div>
            </div>
          ))
        ) : (
          <p className="empty-note">Season mix will appear after live crop data is added.</p>
        )}
      </div>
    </section>
  )
}
