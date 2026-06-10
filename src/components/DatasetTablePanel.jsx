export function DatasetTablePanel({ dataset }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <span className="kicker">Dataset table</span>
        <h2>Uploaded or manually entered crop rows</h2>
      </div>

      <div className="allocation-table-wrap">
        <table className="allocation-table dataset-table">
          <thead>
            <tr>
              <th>Crop</th>
              <th>Season</th>
              <th>Profit</th>
              <th>Land</th>
              <th>Water</th>
              <th>Budget</th>
              <th>Labor</th>
              <th>Fertilizer</th>
              <th>Demand</th>
              <th>Carbon</th>
            </tr>
          </thead>
          <tbody>
            {dataset.length ? (
              dataset.map((crop) => (
                <tr key={`${crop.Crop}-${crop.Season}`}>
                  <td>{crop.Crop}</td>
                  <td>{crop.Season}</td>
                  <td>{crop.Profit_per_acre}</td>
                  <td>{crop.Land_requirement}</td>
                  <td>{crop.Water_requirement}</td>
                  <td>{crop.Budget_requirement}</td>
                  <td>{crop.Labor_requirement}</td>
                  <td>{crop.Fertilizer_requirement}</td>
                  <td>{crop.Market_demand}</td>
                  <td>{crop.Carbon_emission}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="empty-row">
                  No crop dataset is loaded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
