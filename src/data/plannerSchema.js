export const requiredColumns = [
  'Crop',
  'Season',
  'Profit_per_acre',
  'Land_requirement',
  'Water_requirement',
  'Budget_requirement',
  'Labor_requirement',
  'Fertilizer_requirement',
  'Market_demand',
  'Carbon_emission',
]

export const numericColumns = requiredColumns.filter(
  (column) => column !== 'Crop' && column !== 'Season',
)

export const resourceMeta = [
  { key: 'land', label: 'Land', unit: 'acres' },
  { key: 'water', label: 'Water', unit: 'units' },
  { key: 'budget', label: 'Budget', unit: 'INR' },
  { key: 'labor', label: 'Labor', unit: 'days' },
  { key: 'fertilizer', label: 'Fertilizer', unit: 'kg' },
  { key: 'carbon', label: 'Carbon', unit: 'points' },
]

export const defaultResources = {
  land: 10,
  water: 8000,
  budget: 200000,
  labor: 150,
  fertilizer: 500,
  carbon: 600,
}

export function createEmptyDatasetMeta(overrides = {}) {
  return {
    source: 'No dataset loaded',
    rowCount: 0,
    validRows: 0,
    duplicatesRemoved: 0,
    invalidRows: 0,
    issues: [],
    ...overrides,
  }
}

export function createEmptyManualCrop() {
  return {
    Crop: '',
    Season: 'Kharif',
    Profit_per_acre: '',
    Land_requirement: '',
    Water_requirement: '',
    Budget_requirement: '',
    Labor_requirement: '',
    Fertilizer_requirement: '',
    Market_demand: '',
    Carbon_emission: '',
  }
}
