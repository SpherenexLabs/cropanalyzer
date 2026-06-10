export function DataQualityPanel({ datasetMeta, summary }) {
  const issues = datasetMeta.validRows
    ? datasetMeta.issues.length
    ? datasetMeta.issues.slice(0, 5)
    : ['No validation issues in the active dataset.']
    : ['No live dataset loaded yet.']

  return (
    <section className="panel">
      <div className="section-heading">
        <span className="kicker">Data quality</span>
        <h2>Validation notes and input status</h2>
      </div>

      <div className="quality-strip">
        <div>
          <span>Rows scanned</span>
          <strong>{datasetMeta.rowCount}</strong>
        </div>
        <div>
          <span>Invalid rows</span>
          <strong>{datasetMeta.invalidRows}</strong>
        </div>
        <div>
          <span>Duplicates removed</span>
          <strong>{datasetMeta.duplicatesRemoved}</strong>
        </div>
        <div>
          <span>Best water efficiency</span>
          <strong>{summary.mostEfficientCrop?.Crop ?? 'N/A'}</strong>
        </div>
      </div>

      <div className="issue-list">
        {issues.map((issue) => (
          <p key={issue}>{issue}</p>
        ))}
      </div>
    </section>
  )
}
