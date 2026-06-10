import { AnalysisHistoryPanel } from '../components/AnalysisHistoryPanel'
import { PlanResultsPanel } from '../components/PlanResultsPanel'
import { WorkspaceSidebar } from '../components/WorkspaceSidebar'

export function PlanningStudioScreen(props) {
  return (
    <section className="workspace-grid">
      <WorkspaceSidebar
        requiredColumns={props.requiredColumns}
        datasetMeta={props.datasetMeta}
        seasonOptions={props.seasonOptions}
        selectedSeason={props.selectedSeason}
        setSelectedSeason={props.setSelectedSeason}
        resources={props.resources}
        uploadMessage={props.uploadMessage}
        onFileUpload={props.onFileUpload}
        onClearDataset={props.onClearDataset}
        onResourceChange={props.onResourceChange}
        onSaveSnapshot={props.onSaveSnapshot}
        resourceMeta={props.resourceMeta}
        manualCrop={props.manualCrop}
        onManualCropChange={props.onManualCropChange}
        onManualCropSubmit={props.onManualCropSubmit}
      />

      <div className="panel-stack">
        <PlanResultsPanel
          livePlan={props.livePlan}
          dataset={props.dataset}
          recommendationText={props.recommendationText}
          resources={props.resources}
          resourceMeta={props.resourceMeta}
        />
        <AnalysisHistoryPanel analysisHistory={props.analysisHistory} />
      </div>
    </section>
  )
}
