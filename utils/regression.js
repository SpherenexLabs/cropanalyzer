export const REGRESSION_FEATURES = [
  'Water_requirement',
  'Budget_requirement',
  'Labor_requirement',
  'Fertilizer_requirement',
  'Carbon_emission',
]

// Ridge regularization constant — makes X'X invertible even when n < p+1
// Applied only to feature columns (not the intercept), scaled by sample size
const RIDGE_LAMBDA = 0.1

function mean(arr) {
  return arr.reduce((s, v) => s + v, 0) / arr.length
}

function stdDev(arr, mu) {
  const m = mu ?? mean(arr)
  const variance = arr.reduce((s, v) => s + (v - m) ** 2, 0) / arr.length
  return Math.sqrt(variance) || 1
}

function transpose(M) {
  return M[0].map((_, j) => M.map(row => row[j]))
}

function matMul(A, B) {
  return A.map(rowA =>
    B[0].map((_, j) => rowA.reduce((s, v, k) => s + v * B[k][j], 0))
  )
}

// Gauss-Jordan matrix inversion
function invertMatrix(M) {
  const n = M.length
  const A = M.map((row, i) => [
    ...row,
    ...Array.from({ length: n }, (_, j) => +(i === j)),
  ])

  for (let col = 0; col < n; col++) {
    let maxRow = col
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[maxRow][col])) maxRow = row
    }
    ;[A[col], A[maxRow]] = [A[maxRow], A[col]]

    const piv = A[col][col]
    if (Math.abs(piv) < 1e-12) return null

    for (let j = 0; j < 2 * n; j++) A[col][j] /= piv
    for (let row = 0; row < n; row++) {
      if (row === col) continue
      const f = A[row][col]
      for (let j = 0; j < 2 * n; j++) A[row][j] -= f * A[col][j]
    }
  }

  return A.map(row => row.slice(n))
}

// Ridge regression: β = (X'X + λI_features)^-1 X'y
// Using λ scaled by n so regularization stays proportional across sample sizes.
// This guarantees the matrix is invertible with any n ≥ 2.
export function trainLinearRegression(crops) {
  if (!crops || crops.length < 2) return null

  // Standardize each feature (zero mean, unit variance) for numerical stability
  const featureStats = REGRESSION_FEATURES.map(key => {
    const values = crops.map(c => c[key])
    const m = mean(values)
    const s = stdDev(values, m)
    return {
      key,
      label: key.replaceAll('_', ' '),
      mean: m,
      std: s,
      normalized: values.map(v => (v - m) / s),
    }
  })

  // Standardize target
  const targetRaw = crops.map(c => c.Profit_per_acre)
  const targetMean = mean(targetRaw)
  const targetStd = stdDev(targetRaw, targetMean)
  const targetNorm = targetRaw.map(v => (v - targetMean) / targetStd)

  const n = crops.length
  const p = REGRESSION_FEATURES.length // number of features (excluding intercept)

  // Design matrix X: [1, x1_norm, x2_norm, ...] shape (n × p+1)
  const X = Array.from({ length: n }, (_, i) => [
    1,
    ...featureStats.map(fs => fs.normalized[i]),
  ])

  const Xt = transpose(X)
  const XtX = matMul(Xt, X)

  // Add Ridge penalty λ*n to every feature diagonal (col/row 1..p), NOT to intercept (col/row 0)
  // Scaling by n keeps regularization proportional: small for large datasets, just enough for small ones
  const lambda = RIDGE_LAMBDA * n
  const XtXRidge = XtX.map((row, i) =>
    row.map((val, j) => (i === j && i > 0 ? val + lambda : val))
  )

  const XtXInv = invertMatrix(XtXRidge)
  if (!XtXInv) return null // extremely rare — only if all feature values are identical

  const Xty = Xt.map(row => row.reduce((s, val, i) => s + val * targetNorm[i], 0))
  const beta = XtXInv.map(row => row.reduce((s, val, i) => s + val * Xty[i], 0))

  // Predictions in normalized space
  const yHatNorm = X.map(row => row.reduce((s, val, i) => s + val * beta[i], 0))

  // R² (coefficient of determination) against actual normalized targets
  const yMeanNorm = mean(targetNorm)
  const ssTot = targetNorm.reduce((s, v) => s + (v - yMeanNorm) ** 2, 0)
  const ssRes = targetNorm.reduce((s, v, i) => s + (v - yHatNorm[i]) ** 2, 0)
  const rSquared = ssTot > 1e-12 ? Math.max(0, Math.min(1, 1 - ssRes / ssTot)) : 0

  // Feature importance: |coefficient| normalized to sum 100%
  const totalImportance =
    REGRESSION_FEATURES.reduce((s, _, i) => s + Math.abs(beta[i + 1]), 0) || 1

  const featureCoefficients = REGRESSION_FEATURES.map((key, i) => ({
    key,
    label: key.replaceAll('_', ' '),
    coefficient: beta[i + 1],
    importance: Math.abs(beta[i + 1]),
    importancePercent: (Math.abs(beta[i + 1]) / totalImportance) * 100,
    direction: beta[i + 1] >= 0 ? 'positive' : 'negative',
  })).sort((a, b) => b.importance - a.importance)

  // Per-crop predicted vs actual
  const predictions = crops.map((crop, i) => {
    const predicted = Math.max(0, yHatNorm[i] * targetStd + targetMean)
    const actual = crop.Profit_per_acre
    return {
      crop: crop.Crop,
      season: crop.Season,
      actual,
      predicted,
      errorPct: actual > 0 ? ((predicted - actual) / actual) * 100 : 0,
    }
  })

  // Regression sensitivity: score scaled inputs against the original training stats.
  // Re-standardizing after a pure scale change would cancel the effect and flatten the chart.
  const featureSensitivity = featureCoefficients.map(fc => {
    const points = [80, 90, 100, 110, 120].map(ratio => {
      const avgPred =
        crops.reduce((sum, crop) => {
          const xNorm = [
            1,
            ...featureStats.map(fs => {
              const rawValue =
                fs.key === fc.key ? crop[fs.key] * (ratio / 100) : crop[fs.key]
              return (rawValue - fs.mean) / fs.std
            }),
          ]
          const yNorm = xNorm.reduce((acc, value, index) => acc + value * beta[index], 0)
          return sum + Math.max(0, yNorm * targetStd + targetMean)
        }, 0) / crops.length
      return { ratio, label: `${ratio}%`, avgPredicted: avgPred }
    })
    return { key: fc.key, label: fc.label, direction: fc.direction, points }
  })

  return {
    rSquared,
    featureCoefficients,
    featureSensitivity,
    predictions,
    intercept: beta[0],
    featureStats,
    targetMean,
    targetStd,
    sampleSize: n,
  }
}

export function predictProfit(crop, model) {
  if (!model) return crop.Profit_per_acre
  const featNorm = model.featureStats.map(fs => (crop[fs.key] - fs.mean) / fs.std)
  const coefficientByKey = Object.fromEntries(
    model.featureCoefficients.map(feature => [feature.key, feature.coefficient]),
  )
  const betaAll = [
    model.intercept,
    ...model.featureStats.map(feature => coefficientByKey[feature.key] ?? 0),
  ]
  const xAll = [1, ...featNorm]
  const yNorm = xAll.reduce((s, v, i) => s + v * betaAll[i], 0)
  return Math.max(0, yNorm * model.targetStd + model.targetMean)
}

export function getModelQuality(r2) {
  if (r2 >= 0.8) return { label: 'Excellent fit', color: '#2d7a38', bg: 'rgba(45,122,56,0.1)', bar: '#2d7a38' }
  if (r2 >= 0.6) return { label: 'Good fit', color: '#9a6c00', bg: 'rgba(154,108,0,0.1)', bar: '#c49000' }
  if (r2 >= 0.4) return { label: 'Moderate fit', color: '#b85c0e', bg: 'rgba(184,92,14,0.1)', bar: '#d07020' }
  return { label: 'Weak — add more crops', color: '#b83228', bg: 'rgba(184,50,40,0.1)', bar: '#c84038' }
}
