import { useEffect, useMemo, useRef, useState } from 'react'
import {
  createEmptyDatasetMeta,
  createEmptyManualCrop,
  defaultResources,
  resourceMeta,
} from '../data/plannerSchema'
import { hydrateDataset, parseCsv } from '../utils/csv'
import { runOptimization, summarizeDataset } from '../utils/planner'
import {
  fetchWorkspace,
  saveSnapshot,
  saveWorkspace,
} from '../services/plannerRepository'

const defaultUploadMessage =
  'Upload a crop dataset CSV or enter crop values manually to start planning.'

function sanitizeResources(resources) {
  return resourceMeta.reduce((safeResources, resource) => {
    const value = Number(resources?.[resource.key])
    safeResources[resource.key] =
      Number.isFinite(value) && value >= 0 ? value : defaultResources[resource.key]
    return safeResources
  }, {})
}

function buildWorkspacePayload(
  dataset,
  datasetMeta,
  resources,
  selectedSeason,
  analysisHistory,
) {
  return {
    dataset,
    datasetMeta,
    resources,
    selectedSeason,
    analysisHistory,
  }
}

function getSeasonOptions(dataset) {
  return ['Both', ...new Set(dataset.map((crop) => crop.Season))]
}

function pushIssue(issues, message) {
  return [...issues, message].slice(-10)
}

function buildRecommendationText(plan, selectedSeason) {
  if (!plan.allocations.length) {
    return 'No feasible allocation under the recorded constraints.'
  }

  const cropNames = plan.allocations
    .slice(0, 3)
    .map((entry) => entry.crop.Crop)
    .join(', ')

  return `${cropNames} led the ${selectedSeason.toLowerCase()} plan.`
}

function createAnalysisEntry({
  dataset,
  resources,
  selectedSeason,
  source,
  trigger,
}) {
  if (!dataset.length) {
    return null
  }

  const plan = runOptimization(dataset, resources, selectedSeason, {
    step: 0.5,
    maxCrops: 6,
  })
  const summary = summarizeDataset(dataset)

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: new Date().toISOString(),
    trigger,
    source,
    season: selectedSeason,
    totalCrops: dataset.length,
    totalProfit: plan.totalProfit,
    recommendation: buildRecommendationText(plan, selectedSeason),
    bestCrop: summary.bestProfitCrop?.Crop ?? 'N/A',
    allocations: plan.allocations.map((entry) => ({
      crop: entry.crop.Crop,
      season: entry.crop.Season,
      area: entry.area,
      profit: entry.profit,
    })),
  }
}

function appendHistory(history, entry) {
  if (!entry) {
    return history
  }

  return [entry, ...history].slice(0, 8)
}

export function usePlannerWorkspace() {
  const [dataset, setDataset] = useState([])
  const [datasetMeta, setDatasetMeta] = useState(createEmptyDatasetMeta())
  const [resources, setResources] = useState(defaultResources)
  const [selectedSeason, setSelectedSeason] = useState('Both')
  const [uploadMessage, setUploadMessage] = useState(defaultUploadMessage)
  const [manualCrop, setManualCrop] = useState(createEmptyManualCrop())
  const [analysisHistory, setAnalysisHistory] = useState([])
  const [cloudState, setCloudState] = useState({
    status: 'idle',
    label: 'Workspace ready. Upload a CSV, enter crops manually, or refresh from cloud.',
    lastSyncedAt: null,
  })
  const isHydratedRef = useRef(false)

  async function loadWorkspace(showRefreshMessage = false) {
    setCloudState((current) => ({
      ...current,
      status: 'connecting',
      label: showRefreshMessage
        ? 'Refreshing from Firebase workspace'
        : 'Connecting to Firebase workspace',
    }))

    try {
      const remoteWorkspace = await fetchWorkspace()

      if (!remoteWorkspace?.dataset?.length) {
        // If cloud workspace is empty, try loading a local autosave to avoid
        // clobbering user data when Firebase isn't configured or is empty.
        try {
          const local = localStorage.getItem('planner_workspace')

          if (local) {
            const parsed = JSON.parse(local)
            const hydrated = hydrateDataset(parsed.dataset ?? [])
            setDataset(hydrated.crops)
            setDatasetMeta({
              ...createEmptyDatasetMeta(),
              ...hydrated.meta,
              ...parsed.datasetMeta,
              source: parsed.datasetMeta?.source ?? 'Local autosave',
            })
            setResources(sanitizeResources(parsed.resources ?? {}))
            setSelectedSeason(parsed.selectedSeason ?? 'Both')
            setAnalysisHistory(parsed.analysisHistory ?? [])
            setUploadMessage('Loaded workspace from local autosave.')
            setCloudState({
              status: 'idle',
              label: 'Using local autosave (no cloud workspace found).',
              lastSyncedAt: null,
            })
            return
          }
        } catch {
          // ignore parse errors and fall through to empty cloud handling
        }

        setDataset([])
        setDatasetMeta(createEmptyDatasetMeta())
        setSelectedSeason('Both')
        setAnalysisHistory([])
        setCloudState({
          status: 'idle',
          label: 'Firebase workspace is empty. Add crop data manually or upload a CSV to begin.',
          lastSyncedAt: null,
        })
        return
      }

      const hydrated = hydrateDataset(remoteWorkspace.dataset)
      setDataset(hydrated.crops)
      setDatasetMeta({
        ...createEmptyDatasetMeta(),
        ...hydrated.meta,
        ...remoteWorkspace.datasetMeta,
        source: remoteWorkspace.datasetMeta?.source ?? 'Firebase workspace',
      })
      setResources(sanitizeResources(remoteWorkspace.resources))
      setSelectedSeason(remoteWorkspace.selectedSeason ?? 'Both')
      setAnalysisHistory(remoteWorkspace.analysisHistory ?? [])
      setUploadMessage(
        'Loaded the latest cloud workspace from Firebase. The planner is now using synced crop data.',
      )
      setCloudState({
        status: 'synced',
        label: 'Firebase workspace synced successfully',
        lastSyncedAt: remoteWorkspace.updatedAt ?? new Date().toISOString(),
      })
    } catch (error) {
      setCloudState({
        status: 'offline',
        label: `Firebase sync is unavailable. ${error.message}`,
        lastSyncedAt: null,
      })
    }
  }

  useEffect(() => {
    let mounted = true

    ;(async () => {
      try {
        await loadWorkspace(false)
      } finally {
        if (mounted) {
          isHydratedRef.current = true
        }
      }
    })()

    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    if (!isHydratedRef.current) {
      return undefined
    }

    const timeout = window.setTimeout(async () => {
      setCloudState((current) => ({
        ...current,
        status: 'syncing',
        label: 'Saving workspace to Firebase',
      }))

      try {
        const payload = buildWorkspacePayload(
          dataset,
          datasetMeta,
          resources,
          selectedSeason,
          analysisHistory,
        )
        // Persist locally so refreshes work without an active Firebase
        // backend. Then try saving to cloud. Avoid autosaving before
        // initial hydration completes (isHydratedRef).
        try {
          localStorage.setItem('planner_workspace', JSON.stringify(payload))
        } catch {
          // ignore localStorage errors
        }

        await saveWorkspace(payload)
        setCloudState({
          status: 'synced',
          label: 'Workspace saved to Firebase',
          lastSyncedAt: new Date().toISOString(),
        })
      } catch (error) {
        setCloudState((current) => ({
          ...current,
          status: 'offline',
          label: `Autosave paused. ${error.message}`,
        }))
      }
    }, 900)

    return () => window.clearTimeout(timeout)
  }, [dataset, datasetMeta, resources, selectedSeason, analysisHistory])

  const seasonOptions = useMemo(() => getSeasonOptions(dataset), [dataset])

  async function handleFileUpload(event) {
    const [file] = event.target.files ?? []

    if (!file) {
      return
    }

    try {
      const previousEntry = createAnalysisEntry({
        dataset,
        resources,
        selectedSeason,
        source: datasetMeta.source,
        trigger: 'CSV dataset archived',
      })
      const text = await file.text()
      const parsedRows = parseCsv(text)
      const hydrated = hydrateDataset(parsedRows)

      setDataset(hydrated.crops)
      setDatasetMeta({
        ...createEmptyDatasetMeta(),
        ...hydrated.meta,
        source: file.name,
      })
      setSelectedSeason('Both')
      setManualCrop(createEmptyManualCrop())
      setAnalysisHistory((current) => appendHistory(current, previousEntry))
      setUploadMessage(
        `Loaded ${hydrated.crops.length} valid crops from ${file.name}. The live table now shows this dataset, and the previous upload stays in workspace history.`,
      )
    } catch (error) {
      setUploadMessage(error.message)
    } finally {
      event.target.value = ''
    }
  }

  function clearDataset() {
    setDataset([])
    setDatasetMeta(createEmptyDatasetMeta())
    setResources(defaultResources)
    setSelectedSeason('Both')
    setManualCrop(createEmptyManualCrop())
    setAnalysisHistory([])
    setUploadMessage(
      'Cleared all live data and reset the planner inputs. Upload a CSV or enter crops manually to continue.',
    )
  }

  function updateResource(key, nextValue) {
    const parsed = Number(nextValue)

    setResources((current) => ({
      ...current,
      [key]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
    }))
  }

  function updateManualCrop(key, value) {
    setManualCrop((current) => ({
      ...current,
      [key]: value,
    }))
  }

  function addManualCrop() {
    const cropName = String(manualCrop.Crop ?? '').trim()
    const seasonName = String(manualCrop.Season ?? '').trim()
    const previousEntry = createAnalysisEntry({
      dataset,
      resources,
      selectedSeason,
      source: datasetMeta.source,
      trigger: 'Manual crop added',
    })

    if (!cropName || !seasonName) {
      setDatasetMeta((current) =>
        createEmptyDatasetMeta({
          ...current,
          source:
            current.source === 'No dataset loaded'
              ? 'Manual entry workspace'
              : current.source,
          rowCount: current.rowCount + 1,
          invalidRows: current.invalidRows + 1,
          issues: pushIssue(
            current.issues,
            `Manual entry: missing Crop or Season for row attempt ${current.rowCount + 1}.`,
          ),
        }),
      )
      setUploadMessage('Manual entry requires both Crop and Season values.')
      return
    }

    const duplicateExists = dataset.some(
      (crop) =>
        crop.Crop.toLowerCase() === cropName.toLowerCase() &&
        crop.Season.toLowerCase() === seasonName.toLowerCase(),
    )

    if (duplicateExists) {
      setDatasetMeta((current) =>
        createEmptyDatasetMeta({
          ...current,
          source:
            current.source === 'No dataset loaded'
              ? 'Manual entry workspace'
              : current.source,
          rowCount: current.rowCount + 1,
          duplicatesRemoved: current.duplicatesRemoved + 1,
          issues: pushIssue(
            current.issues,
            `Manual entry: duplicate crop-season pair ${cropName} / ${seasonName} was rejected.`,
          ),
        }),
      )
      setUploadMessage(
        `A ${cropName} entry for ${seasonName} already exists. Use a different crop-season pair.`,
      )
      return
    }

    const numericKeys = Object.keys(manualCrop).filter(
      (key) => key !== 'Crop' && key !== 'Season',
    )
    const parsedCrop = {
      Crop: cropName,
      Season: seasonName,
    }

    for (const key of numericKeys) {
      const parsedValue = Number(manualCrop[key])

      if (!Number.isFinite(parsedValue) || parsedValue < 0) {
        setDatasetMeta((current) =>
          createEmptyDatasetMeta({
            ...current,
            source:
              current.source === 'No dataset loaded'
                ? 'Manual entry workspace'
                : current.source,
            rowCount: current.rowCount + 1,
            invalidRows: current.invalidRows + 1,
            issues: pushIssue(
              current.issues,
              `Manual entry: invalid ${key} value for ${cropName || 'crop'} in ${seasonName || 'season'}.`,
            ),
          }),
        )
        setUploadMessage(`Manual entry needs a valid non-negative value for ${key}.`)
        return
      }

      parsedCrop[key] = parsedValue
    }

    setDataset((current) => [...current, parsedCrop])
    setDatasetMeta((current) =>
      createEmptyDatasetMeta({
        ...current,
        source:
          current.validRows > 0 && current.source !== 'No dataset loaded'
            ? current.source
            : 'Manual entry workspace',
        rowCount: current.rowCount + 1,
        validRows: current.validRows + 1,
        issues: current.issues.filter(
          (issue) => issue !== 'No live dataset loaded yet.',
        ),
      }),
    )
    setManualCrop(createEmptyManualCrop())
    setAnalysisHistory((current) => appendHistory(current, previousEntry))
    setUploadMessage(
      `Added ${parsedCrop.Crop} for ${parsedCrop.Season}. Realtime planning has been updated.`,
    )
  }

  async function syncNow() {
    try {
      setCloudState((current) => ({
        ...current,
        status: 'syncing',
        label: 'Manual sync in progress',
      }))

      await saveWorkspace(
        buildWorkspacePayload(
          dataset,
          datasetMeta,
          resources,
          selectedSeason,
          analysisHistory,
        ),
      )

      setCloudState({
        status: 'synced',
        label: 'Manual sync completed',
        lastSyncedAt: new Date().toISOString(),
      })
    } catch (error) {
      setCloudState((current) => ({
        ...current,
        status: 'offline',
        label: `Manual sync failed. ${error.message}`,
      }))
    }
  }

  async function refreshFromCloud() {
    await loadWorkspace(true)
  }

  async function savePlanSnapshot(planContext) {
    try {
      setCloudState((current) => ({
        ...current,
        status: 'syncing',
        label: 'Saving planning snapshot',
      }))

      await saveSnapshot({
        selectedSeason,
        resources,
        datasetMeta,
        planContext,
      })

      setCloudState({
        status: 'synced',
        label: 'Planning snapshot saved',
        lastSyncedAt: new Date().toISOString(),
      })
      setUploadMessage(
        'Saved the current plan snapshot to Firebase so you can reference this recommendation later.',
      )
    } catch (error) {
      setCloudState((current) => ({
        ...current,
        status: 'offline',
        label: `Snapshot save failed. ${error.message}`,
      }))
    }
  }

  return {
    dataset,
    datasetMeta,
    resources,
    selectedSeason,
    setSelectedSeason,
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
  }
}
