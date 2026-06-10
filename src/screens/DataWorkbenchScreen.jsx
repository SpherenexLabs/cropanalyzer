import { AnalysisHistoryPanel } from '../components/AnalysisHistoryPanel'
import { CategoryInsights } from '../components/CategoryInsights'
import { CropCatalogGrid } from '../components/CropCatalogGrid'
import { DatasetTablePanel } from '../components/DatasetTablePanel'
import { MetricChartsPanel } from '../components/MetricChartsPanel'
import { RegressionPanel } from '../components/RegressionPanel'
import { HistoricalDataPanel } from '../components/HistoricalDataPanel'

export function DataWorkbenchScreen({
  categoryTotals,
  seasonMix,
  datasetMeta,
  summary,
  catalog,
  dataset,
  livePlan,
  analysisHistory,
  regressionModel,
}) {
  return (
    <section className="analysis-grid">

      {/* Regression model — always visible (shows prompt when no data) */}
      <div className="full-span">
        <RegressionPanel model={regressionModel} />
      </div>

      {/* Historical records — always visible */}
      <div className="full-span">
        <HistoricalDataPanel currentDataset={dataset} />
      </div>

      {dataset.length ? (
        <>
          <CategoryInsights categoryTotals={categoryTotals} seasonMix={seasonMix} />
          <div className="full-span">
            <MetricChartsPanel dataset={dataset} livePlan={livePlan} />
          </div>
          <div className="full-span">
            <DatasetTablePanel dataset={dataset} />
          </div>
          <div className="full-span">
            <AnalysisHistoryPanel analysisHistory={analysisHistory} />
          </div>
          <div className="full-span">
            <CropCatalogGrid catalog={catalog} />
          </div>
        </>
      ) : (
        <section className="panel full-span empty-workbench">
          <div className="section-heading">
            <span className="kicker">Data Workbench</span>
            <h2>No live dataset loaded yet</h2>
          </div>
          <p className="section-copy">
            The workbench shows only dynamic live data. Upload a crop CSV or add crop values manually
            in Planning Studio to populate categories, tables, charts, and analysis details here.
            The regression model and historical records above are always available as reference.
          </p>
        </section>
      )}
    </section>
  )
}
