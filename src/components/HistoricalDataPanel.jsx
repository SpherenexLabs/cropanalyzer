import { useState } from 'react'
import { historicalCropRecords, historicalYears, historicalCropNames } from '../data/historicalCrops'
import { currencyFormatter, numberFormatter } from '../utils/formatters'

export function HistoricalDataPanel({ currentDataset }) {
  const [filterCrop, setFilterCrop] = useState('All')
  const [filterSeason, setFilterSeason] = useState('All')
  const [filterYear, setFilterYear] = useState('All')

  const filtered = historicalCropRecords.filter(r => {
    if (filterCrop !== 'All' && r.Crop !== filterCrop) return false
    if (filterSeason !== 'All' && r.Season !== filterSeason) return false
    if (filterYear !== 'All' && String(r.Year) !== filterYear) return false
    return true
  })

  // Average profit per crop across all years (for trend summary)
  const trendSummary = historicalCropNames.map(name => {
    const records = historicalCropRecords.filter(r => r.Crop === name)
    const avgProfit = records.reduce((s, r) => s + r.Profit_per_acre, 0) / records.length
    const latest = records.sort((a, b) => b.Year - a.Year)[0]
    const oldest = records.sort((a, b) => a.Year - b.Year)[0]
    const growthPct = oldest?.Profit_per_acre > 0
      ? ((latest.Profit_per_acre - oldest.Profit_per_acre) / oldest.Profit_per_acre) * 100
      : 0
    return { name, avgProfit, latest: latest?.Profit_per_acre ?? 0, growthPct, season: latest?.Season ?? '' }
  }).sort((a, b) => b.avgProfit - a.avgProfit)

  const peakAvg = Math.max(...trendSummary.map(t => t.avgProfit), 1)

  // Match current dataset crops against historical records
  const matchedCrops = currentDataset.length
    ? currentDataset.map(c => {
        const hist = historicalCropRecords.find(
          r => r.Crop.toLowerCase() === c.Crop.toLowerCase() && r.Season === c.Season && r.Year === 2023,
        )
        if (!hist) return null
        const diff = c.Profit_per_acre - hist.Profit_per_acre
        return { crop: c.Crop, season: c.Season, current: c.Profit_per_acre, historical: hist.Profit_per_acre, diff }
      }).filter(Boolean)
    : []

  return (
 <div>
  
 </div>
  )
}
