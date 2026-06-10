function average(values) {
  if (!values.length) {
    return 0
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length
}

function getBand(value, values, labels) {
  if (!values.length) {
    return labels[1]
  }

  const sorted = [...values].sort((left, right) => left - right)
  const lowerBand = sorted[Math.floor((sorted.length - 1) / 3)]
  const upperBand = sorted[Math.floor(((sorted.length - 1) * 2) / 3)]

  if (value <= lowerBand) {
    return labels[0]
  }

  if (value >= upperBand) {
    return labels[2]
  }

  return labels[1]
}

export function buildCatalog(crops) {
  const profits = crops.map((crop) => crop.Profit_per_acre)
  const waters = crops.map((crop) => crop.Water_requirement)
  const budgets = crops.map((crop) => crop.Budget_requirement)
  const carbons = crops.map((crop) => crop.Carbon_emission)

  return crops.map((crop) => ({
    ...crop,
    profitBand: getBand(crop.Profit_per_acre, profits, [
      'Lean return',
      'Balanced return',
      'High return',
    ]),
    waterBand: getBand(crop.Water_requirement, waters, [
      'Low water',
      'Moderate water',
      'High water',
    ]),
    budgetBand: getBand(crop.Budget_requirement, budgets, [
      'Low investment',
      'Medium investment',
      'High investment',
    ]),
    carbonBand: getBand(crop.Carbon_emission, carbons, [
      'Eco-friendly',
      'Moderate carbon',
      'High carbon',
    ]),
  }))
}

export function summarizeDataset(crops) {
  const seasons = [...new Set(crops.map((crop) => crop.Season))]
  const bestProfitCrop = [...crops].sort(
    (left, right) => right.Profit_per_acre - left.Profit_per_acre,
  )[0]
  const mostEfficientCrop = [...crops].sort(
    (left, right) =>
      right.Profit_per_acre / right.Water_requirement -
      left.Profit_per_acre / left.Water_requirement,
  )[0]

  return {
    totalCrops: crops.length,
    seasons,
    averageProfit: average(crops.map((crop) => crop.Profit_per_acre)),
    averageWater: average(crops.map((crop) => crop.Water_requirement)),
    averageCarbon: average(crops.map((crop) => crop.Carbon_emission)),
    bestProfitCrop,
    mostEfficientCrop,
  }
}

export function buildSeasonMix(crops) {
  const counts = crops.reduce((seasonMap, crop) => {
    seasonMap[crop.Season] = (seasonMap[crop.Season] ?? 0) + 1
    return seasonMap
  }, {})

  const peakCount = Math.max(...Object.values(counts), 1)

  return Object.entries(counts).map(([season, count]) => ({
    season,
    count,
    share: (count / peakCount) * 100,
  }))
}

export function buildCategoryTotals(crops) {
  const catalog = buildCatalog(crops)
  const counts = {
    profit: {},
    water: {},
    budget: {},
    carbon: {},
  }

  catalog.forEach((crop) => {
    counts.profit[crop.profitBand] = (counts.profit[crop.profitBand] ?? 0) + 1
    counts.water[crop.waterBand] = (counts.water[crop.waterBand] ?? 0) + 1
    counts.budget[crop.budgetBand] = (counts.budget[crop.budgetBand] ?? 0) + 1
    counts.carbon[crop.carbonBand] = (counts.carbon[crop.carbonBand] ?? 0) + 1
  })

  return counts
}

function calculateMaxArea(crop, remaining) {
  const resourceCaps = [
    crop.Land_requirement > 0
      ? remaining.land / crop.Land_requirement
      : remaining.land,
    crop.Market_demand,
    crop.Water_requirement > 0
      ? remaining.water / crop.Water_requirement
      : remaining.land,
    crop.Budget_requirement > 0
      ? remaining.budget / crop.Budget_requirement
      : remaining.land,
    crop.Labor_requirement > 0
      ? remaining.labor / crop.Labor_requirement
      : remaining.land,
    crop.Fertilizer_requirement > 0
      ? remaining.fertilizer / crop.Fertilizer_requirement
      : remaining.land,
    crop.Carbon_emission > 0
      ? remaining.carbon / crop.Carbon_emission
      : remaining.land,
  ]

  return Math.max(0, Math.min(...resourceCaps))
}

function spendResources(remaining, crop, area) {
  return {
    land: remaining.land - crop.Land_requirement * area,
    water: remaining.water - crop.Water_requirement * area,
    budget: remaining.budget - crop.Budget_requirement * area,
    labor: remaining.labor - crop.Labor_requirement * area,
    fertilizer: remaining.fertilizer - crop.Fertilizer_requirement * area,
    carbon: remaining.carbon - crop.Carbon_emission * area,
  }
}

function isFeasible(remaining) {
  return Object.values(remaining).every((value) => value >= -0.0001)
}

function usageFrom(resources, remaining) {
  return {
    land: Math.max(0, resources.land - remaining.land),
    water: Math.max(0, resources.water - remaining.water),
    budget: Math.max(0, resources.budget - remaining.budget),
    labor: Math.max(0, resources.labor - remaining.labor),
    fertilizer: Math.max(0, resources.fertilizer - remaining.fertilizer),
    carbon: Math.max(0, resources.carbon - remaining.carbon),
  }
}

export function runOptimization(allCrops, resources, selectedSeason, options = {}) {
  const step = options.step ?? 0.5
  const maxCrops = options.maxCrops ?? 6
  const filteredCrops =
    selectedSeason === 'Both'
      ? allCrops
      : allCrops.filter((crop) => crop.Season === selectedSeason)

  if (!filteredCrops.length) {
    return {
      allocations: [],
      totalProfit: 0,
      used: {
        land: 0,
        water: 0,
        budget: 0,
        labor: 0,
        fertilizer: 0,
        carbon: 0,
      },
      unused: { ...resources },
      limitingResourceKey: 'land',
      note: 'No crops are available for the selected season.',
    }
  }

  const rankedCrops = [...filteredCrops]
    .sort((left, right) => right.Profit_per_acre - left.Profit_per_acre)
    .slice(0, maxCrops)

  const skippedCrops = filteredCrops.length - rankedCrops.length
  const startingAllocations = new Array(rankedCrops.length).fill(0)

  function optimisticProfit(startIndex, remainingLand) {
    let landLeft = remainingLand
    let possibleProfit = 0

    for (let index = startIndex; index < rankedCrops.length; index += 1) {
      if (landLeft <= 0) {
        break
      }

      const crop = rankedCrops[index]
      const potentialArea = Math.min(
        crop.Market_demand,
        crop.Land_requirement > 0 ? landLeft / crop.Land_requirement : landLeft,
      )
      possibleProfit += potentialArea * crop.Profit_per_acre
      landLeft -= potentialArea * crop.Land_requirement
    }

    return possibleProfit
  }

  let bestResult = {
    profit: 0,
    allocations: [...startingAllocations],
    remaining: { ...resources },
  }

  function search(index, remaining, allocations, profit) {
    if (index === rankedCrops.length) {
      if (profit > bestResult.profit) {
        bestResult = {
          profit,
          allocations: [...allocations],
          remaining: { ...remaining },
        }
      }
      return
    }

    if (
      profit + optimisticProfit(index, remaining.land) <=
      bestResult.profit + 0.0001
    ) {
      return
    }

    const crop = rankedCrops[index]
    const maxArea = calculateMaxArea(crop, remaining)
    const maxUnits = Math.floor(maxArea / step + 0.0001)

    for (let units = maxUnits; units >= 0; units -= 1) {
      const area = Number((units * step).toFixed(2))
      const nextRemaining = spendResources(remaining, crop, area)

      if (!isFeasible(nextRemaining)) {
        continue
      }

      allocations[index] = area
      search(
        index + 1,
        nextRemaining,
        allocations,
        profit + area * crop.Profit_per_acre,
      )
    }

    allocations[index] = 0
  }

  search(0, { ...resources }, [...startingAllocations], 0)

  const allocations = rankedCrops
    .map((crop, index) => ({
      crop,
      area: bestResult.allocations[index],
      profit: bestResult.allocations[index] * crop.Profit_per_acre,
    }))
    .filter((entry) => entry.area > 0)
    .sort((left, right) => right.profit - left.profit)

  const used = usageFrom(resources, bestResult.remaining)
  const limitingResourceKey = Object.entries(used)
    .map(([key, value]) => ({
      key,
      percent: resources[key] > 0 ? (value / resources[key]) * 100 : 0,
    }))
    .sort((left, right) => right.percent - left.percent)[0]?.key ?? 'land'

  return {
    allocations,
    totalProfit: bestResult.profit,
    used,
    unused: bestResult.remaining,
    limitingResourceKey,
    note:
      skippedCrops > 0
        ? `Realtime planning is prioritizing the top ${rankedCrops.length} crops by profitability for a fast browser-side result.`
        : 'Recalculates instantly whenever the dataset, season, or resource limits change.',
  }
}
