import { useEffect, useMemo, useState } from 'react'
import { AppShell } from './components/AppShell'
import { OverviewScreen } from './screens/OverviewScreen'
import { PlanningStudioScreen } from './screens/PlanningStudioScreen'
import { ScenarioLabScreen } from './screens/ScenarioLabScreen'
import { DataWorkbenchScreen } from './screens/DataWorkbenchScreen'
import { requiredColumns, resourceMeta } from './data/plannerSchema'
import { usePlannerWorkspace } from './hooks/usePlannerWorkspace'
import {
  buildCatalog,
  buildCategoryTotals,
  buildSeasonMix,
  runOptimization,
  summarizeDataset,
} from './utils/planner'
import { trainLinearRegression } from './utils/regression'
import './styles/app.css'

function App() {
  const {
    dataset,
    datasetMeta,
    selectedSeason,
    setSelectedSeason,
    resources,
    uploadMessage,
    cloudState,
    seasonOptions,
    handleFileUpload,
    clearDataset,
    updateResource,
    manualCrop,
    updateManualCrop,
    addManualCrop,
    analysisHistory,
    syncNow,
    refreshFromCloud,
    savePlanSnapshot,
  } = usePlannerWorkspace()

  const [activeScreen, setActiveScreen] = useState('overview')
  const [liveTime, setLiveTime] = useState(new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setLiveTime(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const visibleCrops = useMemo(() => {
    if (selectedSeason === 'Both') return dataset
    return dataset.filter(crop => crop.Season === selectedSeason)
  }, [dataset, selectedSeason])

  const analysisCrops = visibleCrops.length ? visibleCrops : dataset
  const summary = useMemo(() => summarizeDataset(analysisCrops), [analysisCrops])
  const catalog = useMemo(() => buildCatalog(analysisCrops), [analysisCrops])
  const seasonMix = useMemo(() => buildSeasonMix(dataset), [dataset])
  const categoryTotals = useMemo(() => buildCategoryTotals(analysisCrops), [analysisCrops])

  // Linear regression model trained on the full uploaded dataset
  const regressionModel = useMemo(() => trainLinearRegression(dataset), [dataset])

  const livePlan = useMemo(
    () => runOptimization(dataset, resources, selectedSeason, { step: 0.5, maxCrops: 6 }),
    [dataset, resources, selectedSeason],
  )

  const recommendationText = useMemo(() => {
    if (!livePlan.allocations.length) {
      return 'Current limits do not create a feasible crop mix yet. Add crop rows or increase one or more resources to unlock a plan.'
    }
    const cropNames = livePlan.allocations.slice(0, 3).map(e => e.crop.Crop).join(', ')
    const modelNote = regressionModel
      ? ` (Model R² = ${(regressionModel.rSquared * 100).toFixed(0)}%, top driver: ${regressionModel.featureCoefficients[0]?.label ?? 'N/A'})`
      : ''
    return `${cropNames} lead the strongest ${selectedSeason.toLowerCase()} plan under the current resource envelope.${modelNote}`
  }, [livePlan.allocations, selectedSeason, regressionModel])

  const scenarios = useMemo(
    () =>
      [
        { title: 'Water stress', description: 'Water reduced by 30% to simulate a dry irrigation cycle.', resources: { ...resources, water: Math.round(resources.water * 0.7) } },
        { title: 'Land reduction', description: 'Land reduced by 25% to test tighter acreage availability.', resources: { ...resources, land: Math.max(1, Number((resources.land * 0.75).toFixed(1))) } },
        { title: 'Budget boost', description: 'Budget increased by 20% to test a stronger capital strategy.', resources: { ...resources, budget: Math.round(resources.budget * 1.2) } },
        { title: 'Labor shortage', description: 'Labor reduced by 20% to compare workforce-constrained planning.', resources: { ...resources, labor: Math.round(resources.labor * 0.8) } },
        { title: 'Fertilizer limit', description: 'Fertilizer reduced by 30% to test nutrient-constrained planning.', resources: { ...resources, fertilizer: Math.round(resources.fertilizer * 0.7) } },
        { title: 'Strict carbon', description: 'Carbon limit reduced by 25% for a sustainability-first plan.', resources: { ...resources, carbon: Math.round(resources.carbon * 0.75) } },
      ].map(scenario => ({
        ...scenario,
        result: runOptimization(dataset, scenario.resources, selectedSeason, { step: 1, maxCrops: 5 }),
      })),
    [dataset, resources, selectedSeason],
  )

  const waterSensitivity = useMemo(
    () =>
      [120, 100, 80, 60, 40].map(ratio => {
        const result = runOptimization(
          dataset,
          { ...resources, water: Math.round(resources.water * (ratio / 100)) },
          selectedSeason,
          { step: 1, maxCrops: 5 },
        )
        return { label: `${ratio}% water`, ratio, profit: result.totalProfit }
      }),
    [dataset, resources, selectedSeason],
  )

  const profitSensitivity = useMemo(
    () =>
      [120, 110, 100, 90, 80].map(ratio => {
        const adjustedDataset = dataset.map(crop => ({
          ...crop,
          Profit_per_acre: Math.round(crop.Profit_per_acre * (ratio / 100)),
        }))
        const result = runOptimization(adjustedDataset, resources, selectedSeason, { step: 1, maxCrops: 5 })
        return { label: `${ratio}% profit`, ratio, profit: result.totalProfit }
      }),
    [dataset, resources, selectedSeason],
  )

  const highestWaterSensitivityProfit = Math.max(...waterSensitivity.map(e => e.profit), 1)
  const highestProfitSensitivityProfit = Math.max(...profitSensitivity.map(e => e.profit), 1)

  const screens = [
    { id: 'overview', label: 'Overview', description: 'Project scope and live dashboard summary' },
    { id: 'planning', label: 'Planning Studio', description: 'Dynamic crop allocation and cloud-synced inputs' },
    { id: 'scenarios', label: 'Scenario Lab', description: 'LP what-if analysis and regression sensitivity' },
    { id: 'data', label: 'Data Workbench', description: 'Regression model, historical records, charts, tables' },
  ]

  const activeScreenComponent = {
    overview: (
      <OverviewScreen
        datasetMeta={datasetMeta}
        selectedSeason={selectedSeason}
        liveTime={liveTime}
        summary={summary}
        livePlan={livePlan}
        recommendationText={recommendationText}
        seasonMix={seasonMix}
        cloudState={cloudState}
        regressionModel={regressionModel}
      />
    ),
    planning: (
      <PlanningStudioScreen
        requiredColumns={requiredColumns}
        datasetMeta={datasetMeta}
        dataset={analysisCrops}
        seasonOptions={seasonOptions}
        selectedSeason={selectedSeason}
        setSelectedSeason={setSelectedSeason}
        resources={resources}
        uploadMessage={uploadMessage}
        onFileUpload={handleFileUpload}
        onClearDataset={clearDataset}
        onResourceChange={updateResource}
        manualCrop={manualCrop}
        onManualCropChange={updateManualCrop}
        onManualCropSubmit={addManualCrop}
        livePlan={livePlan}
        recommendationText={recommendationText}
        resourceMeta={resourceMeta}
        analysisHistory={analysisHistory}
        regressionModel={regressionModel}
        onSaveSnapshot={() => savePlanSnapshot({ summary, recommendationText, livePlan })}
      />
    ),
    scenarios: (
      <ScenarioLabScreen
        scenarios={scenarios}
        waterSensitivity={waterSensitivity}
        profitSensitivity={profitSensitivity}
        highestWaterSensitivityProfit={highestWaterSensitivityProfit}
        highestProfitSensitivityProfit={highestProfitSensitivityProfit}
        resourceMeta={resourceMeta}
        regressionModel={regressionModel}
      />
    ),
    data: (
      <DataWorkbenchScreen
        categoryTotals={categoryTotals}
        seasonMix={seasonMix}
        datasetMeta={datasetMeta}
        summary={summary}
        catalog={catalog}
        dataset={analysisCrops}
        livePlan={livePlan}
        analysisHistory={analysisHistory}
        regressionModel={regressionModel}
      />
    ),
  }[activeScreen]

  return (
    <AppShell
      activeScreen={activeScreen}
      screens={screens}
      onScreenChange={setActiveScreen}
      cloudState={cloudState}
      seasonOptions={seasonOptions}
      selectedSeason={selectedSeason}
      onSeasonChange={setSelectedSeason}
      onSyncNow={syncNow}
      onRefreshFromCloud={refreshFromCloud}
    >
      {activeScreenComponent}
    </AppShell>
  )
}

export default App
