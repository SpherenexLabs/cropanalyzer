// Historical Indian agricultural crop records (2019-2023)
// Profit_per_acre: INR | Water_requirement: mm/season | Budget_requirement: INR/acre
// Labor_requirement: person-days/acre | Fertilizer_requirement: kg/acre
// Market_demand: acres (market absorption capacity) | Carbon_emission: kg CO2-eq/acre

export const historicalCropRecords = [
  // ── Kharif 2023 ──────────────────────────────────────────────
  { Crop: 'Rice', Season: 'Kharif', Year: 2023, Profit_per_acre: 32000, Land_requirement: 1, Water_requirement: 1200, Budget_requirement: 18000, Labor_requirement: 42, Fertilizer_requirement: 120, Market_demand: 80, Carbon_emission: 95 },
  { Crop: 'Maize', Season: 'Kharif', Year: 2023, Profit_per_acre: 24000, Land_requirement: 1, Water_requirement: 600, Budget_requirement: 12000, Labor_requirement: 28, Fertilizer_requirement: 90, Market_demand: 60, Carbon_emission: 55 },
  { Crop: 'Cotton', Season: 'Kharif', Year: 2023, Profit_per_acre: 45000, Land_requirement: 1, Water_requirement: 720, Budget_requirement: 25000, Labor_requirement: 55, Fertilizer_requirement: 140, Market_demand: 40, Carbon_emission: 88 },
  { Crop: 'Soybean', Season: 'Kharif', Year: 2023, Profit_per_acre: 20000, Land_requirement: 1, Water_requirement: 450, Budget_requirement: 10000, Labor_requirement: 22, Fertilizer_requirement: 60, Market_demand: 50, Carbon_emission: 38 },
  { Crop: 'Groundnut', Season: 'Kharif', Year: 2023, Profit_per_acre: 28000, Land_requirement: 1, Water_requirement: 500, Budget_requirement: 14000, Labor_requirement: 35, Fertilizer_requirement: 80, Market_demand: 35, Carbon_emission: 42 },
  { Crop: 'Sugarcane', Season: 'Kharif', Year: 2023, Profit_per_acre: 55000, Land_requirement: 1, Water_requirement: 2000, Budget_requirement: 32000, Labor_requirement: 70, Fertilizer_requirement: 200, Market_demand: 25, Carbon_emission: 130 },
  { Crop: 'Turmeric', Season: 'Kharif', Year: 2023, Profit_per_acre: 62000, Land_requirement: 1, Water_requirement: 900, Budget_requirement: 28000, Labor_requirement: 60, Fertilizer_requirement: 110, Market_demand: 15, Carbon_emission: 65 },
  { Crop: 'Bajra', Season: 'Kharif', Year: 2023, Profit_per_acre: 16000, Land_requirement: 1, Water_requirement: 300, Budget_requirement: 8000, Labor_requirement: 18, Fertilizer_requirement: 50, Market_demand: 45, Carbon_emission: 28 },

  // ── Rabi 2023 ─────────────────────────────────────────────────
  { Crop: 'Wheat', Season: 'Rabi', Year: 2023, Profit_per_acre: 38000, Land_requirement: 1, Water_requirement: 450, Budget_requirement: 15000, Labor_requirement: 30, Fertilizer_requirement: 100, Market_demand: 90, Carbon_emission: 60 },
  { Crop: 'Mustard', Season: 'Rabi', Year: 2023, Profit_per_acre: 22000, Land_requirement: 1, Water_requirement: 350, Budget_requirement: 9000, Labor_requirement: 20, Fertilizer_requirement: 70, Market_demand: 55, Carbon_emission: 35 },
  { Crop: 'Chickpea', Season: 'Rabi', Year: 2023, Profit_per_acre: 28000, Land_requirement: 1, Water_requirement: 380, Budget_requirement: 11000, Labor_requirement: 24, Fertilizer_requirement: 55, Market_demand: 60, Carbon_emission: 30 },
  { Crop: 'Potato', Season: 'Rabi', Year: 2023, Profit_per_acre: 48000, Land_requirement: 1, Water_requirement: 550, Budget_requirement: 22000, Labor_requirement: 48, Fertilizer_requirement: 160, Market_demand: 30, Carbon_emission: 75 },
  { Crop: 'Onion', Season: 'Rabi', Year: 2023, Profit_per_acre: 42000, Land_requirement: 1, Water_requirement: 480, Budget_requirement: 18000, Labor_requirement: 50, Fertilizer_requirement: 130, Market_demand: 35, Carbon_emission: 58 },
  { Crop: 'Lentil', Season: 'Rabi', Year: 2023, Profit_per_acre: 18000, Land_requirement: 1, Water_requirement: 300, Budget_requirement: 8500, Labor_requirement: 18, Fertilizer_requirement: 45, Market_demand: 40, Carbon_emission: 22 },
  { Crop: 'Barley', Season: 'Rabi', Year: 2023, Profit_per_acre: 15000, Land_requirement: 1, Water_requirement: 350, Budget_requirement: 7500, Labor_requirement: 16, Fertilizer_requirement: 60, Market_demand: 35, Carbon_emission: 32 },
  { Crop: 'Peas', Season: 'Rabi', Year: 2023, Profit_per_acre: 25000, Land_requirement: 1, Water_requirement: 380, Budget_requirement: 10000, Labor_requirement: 22, Fertilizer_requirement: 50, Market_demand: 28, Carbon_emission: 25 },

  // ── Kharif 2022 ──────────────────────────────────────────────
  { Crop: 'Rice', Season: 'Kharif', Year: 2022, Profit_per_acre: 30000, Land_requirement: 1, Water_requirement: 1200, Budget_requirement: 17000, Labor_requirement: 40, Fertilizer_requirement: 118, Market_demand: 78, Carbon_emission: 92 },
  { Crop: 'Maize', Season: 'Kharif', Year: 2022, Profit_per_acre: 22000, Land_requirement: 1, Water_requirement: 580, Budget_requirement: 11500, Labor_requirement: 26, Fertilizer_requirement: 88, Market_demand: 58, Carbon_emission: 52 },
  { Crop: 'Cotton', Season: 'Kharif', Year: 2022, Profit_per_acre: 42000, Land_requirement: 1, Water_requirement: 700, Budget_requirement: 24000, Labor_requirement: 52, Fertilizer_requirement: 138, Market_demand: 38, Carbon_emission: 85 },
  { Crop: 'Soybean', Season: 'Kharif', Year: 2022, Profit_per_acre: 18500, Land_requirement: 1, Water_requirement: 440, Budget_requirement: 9500, Labor_requirement: 20, Fertilizer_requirement: 58, Market_demand: 48, Carbon_emission: 36 },
  { Crop: 'Groundnut', Season: 'Kharif', Year: 2022, Profit_per_acre: 26000, Land_requirement: 1, Water_requirement: 480, Budget_requirement: 13500, Labor_requirement: 33, Fertilizer_requirement: 78, Market_demand: 33, Carbon_emission: 40 },
  { Crop: 'Sugarcane', Season: 'Kharif', Year: 2022, Profit_per_acre: 51000, Land_requirement: 1, Water_requirement: 1950, Budget_requirement: 30000, Labor_requirement: 68, Fertilizer_requirement: 195, Market_demand: 24, Carbon_emission: 126 },
  { Crop: 'Bajra', Season: 'Kharif', Year: 2022, Profit_per_acre: 14500, Land_requirement: 1, Water_requirement: 290, Budget_requirement: 7500, Labor_requirement: 17, Fertilizer_requirement: 48, Market_demand: 44, Carbon_emission: 27 },

  // ── Rabi 2022 ─────────────────────────────────────────────────
  { Crop: 'Wheat', Season: 'Rabi', Year: 2022, Profit_per_acre: 35000, Land_requirement: 1, Water_requirement: 440, Budget_requirement: 14000, Labor_requirement: 28, Fertilizer_requirement: 98, Market_demand: 88, Carbon_emission: 58 },
  { Crop: 'Mustard', Season: 'Rabi', Year: 2022, Profit_per_acre: 20000, Land_requirement: 1, Water_requirement: 340, Budget_requirement: 8500, Labor_requirement: 18, Fertilizer_requirement: 68, Market_demand: 52, Carbon_emission: 33 },
  { Crop: 'Chickpea', Season: 'Rabi', Year: 2022, Profit_per_acre: 26000, Land_requirement: 1, Water_requirement: 370, Budget_requirement: 10500, Labor_requirement: 22, Fertilizer_requirement: 52, Market_demand: 58, Carbon_emission: 28 },
  { Crop: 'Potato', Season: 'Rabi', Year: 2022, Profit_per_acre: 44000, Land_requirement: 1, Water_requirement: 530, Budget_requirement: 20000, Labor_requirement: 46, Fertilizer_requirement: 155, Market_demand: 29, Carbon_emission: 72 },
  { Crop: 'Onion', Season: 'Rabi', Year: 2022, Profit_per_acre: 38000, Land_requirement: 1, Water_requirement: 460, Budget_requirement: 17000, Labor_requirement: 48, Fertilizer_requirement: 125, Market_demand: 33, Carbon_emission: 55 },
  { Crop: 'Lentil', Season: 'Rabi', Year: 2022, Profit_per_acre: 16500, Land_requirement: 1, Water_requirement: 290, Budget_requirement: 8000, Labor_requirement: 17, Fertilizer_requirement: 44, Market_demand: 38, Carbon_emission: 21 },
  { Crop: 'Barley', Season: 'Rabi', Year: 2022, Profit_per_acre: 14000, Land_requirement: 1, Water_requirement: 340, Budget_requirement: 7200, Labor_requirement: 15, Fertilizer_requirement: 58, Market_demand: 33, Carbon_emission: 30 },

  // ── Kharif 2021 ──────────────────────────────────────────────
  { Crop: 'Rice', Season: 'Kharif', Year: 2021, Profit_per_acre: 27500, Land_requirement: 1, Water_requirement: 1180, Budget_requirement: 16000, Labor_requirement: 39, Fertilizer_requirement: 115, Market_demand: 75, Carbon_emission: 90 },
  { Crop: 'Maize', Season: 'Kharif', Year: 2021, Profit_per_acre: 20000, Land_requirement: 1, Water_requirement: 560, Budget_requirement: 11000, Labor_requirement: 24, Fertilizer_requirement: 85, Market_demand: 56, Carbon_emission: 50 },
  { Crop: 'Cotton', Season: 'Kharif', Year: 2021, Profit_per_acre: 39000, Land_requirement: 1, Water_requirement: 690, Budget_requirement: 23000, Labor_requirement: 50, Fertilizer_requirement: 135, Market_demand: 36, Carbon_emission: 82 },
  { Crop: 'Soybean', Season: 'Kharif', Year: 2021, Profit_per_acre: 17000, Land_requirement: 1, Water_requirement: 420, Budget_requirement: 9000, Labor_requirement: 19, Fertilizer_requirement: 56, Market_demand: 46, Carbon_emission: 34 },
  { Crop: 'Sugarcane', Season: 'Kharif', Year: 2021, Profit_per_acre: 48000, Land_requirement: 1, Water_requirement: 1900, Budget_requirement: 28000, Labor_requirement: 65, Fertilizer_requirement: 190, Market_demand: 23, Carbon_emission: 122 },
  { Crop: 'Bajra', Season: 'Kharif', Year: 2021, Profit_per_acre: 13500, Land_requirement: 1, Water_requirement: 280, Budget_requirement: 7000, Labor_requirement: 16, Fertilizer_requirement: 46, Market_demand: 42, Carbon_emission: 26 },

  // ── Rabi 2021 ─────────────────────────────────────────────────
  { Crop: 'Wheat', Season: 'Rabi', Year: 2021, Profit_per_acre: 33000, Land_requirement: 1, Water_requirement: 430, Budget_requirement: 13500, Labor_requirement: 27, Fertilizer_requirement: 95, Market_demand: 85, Carbon_emission: 56 },
  { Crop: 'Mustard', Season: 'Rabi', Year: 2021, Profit_per_acre: 19000, Land_requirement: 1, Water_requirement: 330, Budget_requirement: 8200, Labor_requirement: 17, Fertilizer_requirement: 66, Market_demand: 50, Carbon_emission: 32 },
  { Crop: 'Chickpea', Season: 'Rabi', Year: 2021, Profit_per_acre: 24500, Land_requirement: 1, Water_requirement: 360, Budget_requirement: 10000, Labor_requirement: 21, Fertilizer_requirement: 50, Market_demand: 55, Carbon_emission: 27 },
  { Crop: 'Potato', Season: 'Rabi', Year: 2021, Profit_per_acre: 40000, Land_requirement: 1, Water_requirement: 510, Budget_requirement: 19000, Labor_requirement: 44, Fertilizer_requirement: 150, Market_demand: 27, Carbon_emission: 70 },
  { Crop: 'Onion', Season: 'Rabi', Year: 2021, Profit_per_acre: 35000, Land_requirement: 1, Water_requirement: 440, Budget_requirement: 16000, Labor_requirement: 46, Fertilizer_requirement: 120, Market_demand: 32, Carbon_emission: 53 },

  // ── Kharif 2020 ──────────────────────────────────────────────
  { Crop: 'Rice', Season: 'Kharif', Year: 2020, Profit_per_acre: 25000, Land_requirement: 1, Water_requirement: 1160, Budget_requirement: 15000, Labor_requirement: 38, Fertilizer_requirement: 112, Market_demand: 72, Carbon_emission: 88 },
  { Crop: 'Maize', Season: 'Kharif', Year: 2020, Profit_per_acre: 18500, Land_requirement: 1, Water_requirement: 540, Budget_requirement: 10500, Labor_requirement: 23, Fertilizer_requirement: 82, Market_demand: 54, Carbon_emission: 48 },
  { Crop: 'Cotton', Season: 'Kharif', Year: 2020, Profit_per_acre: 36000, Land_requirement: 1, Water_requirement: 680, Budget_requirement: 22000, Labor_requirement: 48, Fertilizer_requirement: 132, Market_demand: 35, Carbon_emission: 80 },
  { Crop: 'Soybean', Season: 'Kharif', Year: 2020, Profit_per_acre: 15500, Land_requirement: 1, Water_requirement: 400, Budget_requirement: 8500, Labor_requirement: 18, Fertilizer_requirement: 54, Market_demand: 44, Carbon_emission: 32 },
  { Crop: 'Sugarcane', Season: 'Kharif', Year: 2020, Profit_per_acre: 44000, Land_requirement: 1, Water_requirement: 1850, Budget_requirement: 27000, Labor_requirement: 62, Fertilizer_requirement: 185, Market_demand: 22, Carbon_emission: 118 },

  // ── Rabi 2020 ─────────────────────────────────────────────────
  { Crop: 'Wheat', Season: 'Rabi', Year: 2020, Profit_per_acre: 30000, Land_requirement: 1, Water_requirement: 420, Budget_requirement: 13000, Labor_requirement: 26, Fertilizer_requirement: 92, Market_demand: 82, Carbon_emission: 54 },
  { Crop: 'Mustard', Season: 'Rabi', Year: 2020, Profit_per_acre: 17500, Land_requirement: 1, Water_requirement: 320, Budget_requirement: 8000, Labor_requirement: 16, Fertilizer_requirement: 64, Market_demand: 48, Carbon_emission: 31 },
  { Crop: 'Chickpea', Season: 'Rabi', Year: 2020, Profit_per_acre: 22000, Land_requirement: 1, Water_requirement: 350, Budget_requirement: 9500, Labor_requirement: 20, Fertilizer_requirement: 48, Market_demand: 52, Carbon_emission: 26 },
  { Crop: 'Potato', Season: 'Rabi', Year: 2020, Profit_per_acre: 36000, Land_requirement: 1, Water_requirement: 500, Budget_requirement: 18000, Labor_requirement: 42, Fertilizer_requirement: 145, Market_demand: 26, Carbon_emission: 68 },
  { Crop: 'Onion', Season: 'Rabi', Year: 2020, Profit_per_acre: 31000, Land_requirement: 1, Water_requirement: 420, Budget_requirement: 15000, Labor_requirement: 44, Fertilizer_requirement: 115, Market_demand: 30, Carbon_emission: 50 },
]

export const historicalYears = [...new Set(historicalCropRecords.map(r => r.Year))].sort((a, b) => b - a)
export const historicalCropNames = [...new Set(historicalCropRecords.map(r => r.Crop))].sort()

export function getHistoricalTrend(cropName, season) {
  return historicalCropRecords
    .filter(r => r.Crop === cropName && r.Season === season)
    .sort((a, b) => a.Year - b.Year)
}

export function getLatestHistoricalRecord(cropName, season) {
  const records = getHistoricalTrend(cropName, season)
  return records[records.length - 1] ?? null
}
