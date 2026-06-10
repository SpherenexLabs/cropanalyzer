import { compactFormatter, currencyFormatter, numberFormatter } from '../utils/formatters'

export function CropCatalogGrid({ catalog }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <span className="kicker">Crop explorer</span>
        <h2>Crop catalog and categorization cards</h2>
      </div>

      <div className="catalog-grid">
        {catalog.map((crop) => (
          <article key={`${crop.Crop}-${crop.Season}`} className="crop-card">
            <div className="crop-card-top">
              <div>
                <h3>{crop.Crop}</h3>
                <span>{crop.Season}</span>
              </div>
              <strong>{currencyFormatter.format(crop.Profit_per_acre)}</strong>
            </div>
            <p>
              Water {numberFormatter.format(crop.Water_requirement)} | Budget{' '}
              {compactFormatter.format(crop.Budget_requirement)} | Carbon{' '}
              {numberFormatter.format(crop.Carbon_emission)}
            </p>
            <div className="tag-row">
              <span>{crop.profitBand}</span>
              <span>{crop.waterBand}</span>
              <span>{crop.carbonBand}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
