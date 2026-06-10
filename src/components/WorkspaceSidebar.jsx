export function WorkspaceSidebar({
  requiredColumns,
  datasetMeta,
  seasonOptions,
  selectedSeason,
  setSelectedSeason,
  resources,
  uploadMessage,
  onFileUpload,
  onClearDataset,
  onResourceChange,
  onSaveSnapshot,
  resourceMeta,
  manualCrop,
  onManualCropChange,
  onManualCropSubmit,
}) {
  const hasInvalidRows = datasetMeta.invalidRows > 0
  const hasDuplicates = datasetMeta.duplicatesRemoved > 0
  const hasIssues = datasetMeta.issues.length > 0
  const csvHeaderTemplate = requiredColumns.join(',')
  const csvSampleRow = [
    'Tomato',
    'Kharif',
    '65000',
    '1',
    '900',
    '25000',
    '18',
    '80',
    '3',
    '45',
  ].join(',')

  return (
    <aside className="panel control-panel">
      <div className="section-heading">
        <span className="kicker">Planning inputs</span>
        <h2>Workspace controls</h2>
      </div>

      <label className="upload-box">
        <span>Upload crop dataset CSV</span>
        <small>Required fields: {requiredColumns.join(', ')}</small>
        <div className="csv-format-box">
          <strong>CSV format</strong>
          <code>{csvHeaderTemplate}</code>
          <strong>Example row</strong>
          <code>{csvSampleRow}</code>
          <small>Use the same column order. Keep all numeric fields non-negative numbers.</small>
        </div>
        <input type="file" accept=".csv" onChange={onFileUpload} />
      </label>

      <div className="button-row two-up">
        <button type="button" className="ghost-button" onClick={onClearDataset}>
          Clear data
        </button>
        <button type="button" className="primary-button" onClick={onSaveSnapshot}>
          Save snapshot
        </button>
      </div>

      <p className="helper-text">{uploadMessage}</p>

      {/* Validation feedback — only shown when there are actual issues */}
      {(hasInvalidRows || hasDuplicates || hasIssues) && (
        <div className="validation-feedback">
          <div className="vf-header">
            <span className="kicker vf-kicker">Validation report</span>
            <span className="vf-summary">
              {[
                hasInvalidRows && `${datasetMeta.invalidRows} invalid row${datasetMeta.invalidRows > 1 ? 's' : ''} skipped`,
                hasDuplicates && `${datasetMeta.duplicatesRemoved} duplicate${datasetMeta.duplicatesRemoved > 1 ? 's' : ''} removed`,
              ].filter(Boolean).join(' · ')}
            </span>
          </div>

          {hasInvalidRows && (
            <div className="vf-block vf-invalid">
              <strong className="vf-block-title">
                Invalid rows ({datasetMeta.invalidRows})
              </strong>
              <p className="vf-block-desc">
                These rows were skipped because they contain missing or non-numeric values in
                required columns. Fix the values and re-upload the CSV, or enter them manually below.
              </p>
              {hasIssues && (
                <ul className="vf-issue-list">
                  {datasetMeta.issues
                    .filter(i => i.toLowerCase().includes('invalid') || i.toLowerCase().includes('missing'))
                    .slice(0, 5)
                    .map(issue => (
                      <li key={issue} className="vf-issue-row vf-issue-error">{issue}</li>
                    ))}
                </ul>
              )}
            </div>
          )}

          {hasDuplicates && (
            <div className="vf-block vf-duplicate">
              <strong className="vf-block-title">
                Duplicates removed ({datasetMeta.duplicatesRemoved})
              </strong>
              <p className="vf-block-desc">
                Rows with the same Crop + Season combination were detected. Only the first occurrence
                is kept. Each crop-season pair must be unique in the dataset.
              </p>
              {hasIssues && (
                <ul className="vf-issue-list">
                  {datasetMeta.issues
                    .filter(i => i.toLowerCase().includes('duplicate'))
                    .slice(0, 5)
                    .map(issue => (
                      <li key={issue} className="vf-issue-row vf-issue-warn">{issue}</li>
                    ))}
                </ul>
              )}
            </div>
          )}

          <p className="vf-footer">
            {datasetMeta.validRows} of {datasetMeta.rowCount} rows accepted into the active dataset.
          </p>
        </div>
      )}

      <div className="manual-entry-card">
        <div className="section-heading compact-head">
          <span className="kicker">Manual entry</span>
          <h2>Add crop values manually</h2>
        </div>

        <div className="manual-grid">
          <label className="resource-field span-two">
            <span>Crop name</span>
            <input
              type="text"
              value={manualCrop.Crop}
              onChange={(event) => onManualCropChange('Crop', event.target.value)}
              placeholder="e.g. Tomato"
            />
          </label>

          <label className="resource-field span-two">
            <span>Season</span>
            <select
              value={manualCrop.Season}
              onChange={(event) => onManualCropChange('Season', event.target.value)}
            >
              <option value="Kharif">Kharif</option>
              <option value="Rabi">Rabi</option>
              <option value="Summer">Summer</option>
            </select>
          </label>

          {requiredColumns
            .filter((field) => field !== 'Crop' && field !== 'Season')
            .map((field) => (
              <label key={field} className="resource-field">
                <span>{field.replaceAll('_', ' ')}</span>
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={manualCrop[field]}
                  onChange={(event) => onManualCropChange(field, event.target.value)}
                  placeholder="0"
                />
              </label>
            ))}
        </div>

        <div className="button-row">
          <button type="button" className="primary-button" onClick={onManualCropSubmit}>
            Add crop manually
          </button>
        </div>
      </div>

      <div className="quality-strip compact">
        <div>
          <span>Data source</span>
          <strong>{datasetMeta.source}</strong>
        </div>
        <div>
          <span>Valid rows</span>
          <strong>{datasetMeta.validRows}</strong>
        </div>
      </div>

      <div className="field-group">
        <label>
          <span>Planning season</span>
          <select
            value={selectedSeason}
            onChange={(event) => setSelectedSeason(event.target.value)}
          >
            {seasonOptions.map((season) => (
              <option key={season} value={season}>
                {season}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="resource-grid">
        {resourceMeta.map((resource) => (
          <label key={resource.key} className="resource-field">
            <span>{resource.label}</span>
            <input
              type="number"
              min="0"
              step={resource.key === 'land' ? '0.5' : '10'}
              value={resources[resource.key]}
              onChange={(event) => onResourceChange(resource.key, event.target.value)}
            />
            <small>{resource.unit}</small>
          </label>
        ))}
      </div>
    </aside>
  )
}
