export const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export const numberFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 1,
})

export const compactFormatter = new Intl.NumberFormat('en-IN', {
  notation: 'compact',
  maximumFractionDigits: 1,
})

export function formatValue(value, unit) {
  if (unit === 'INR') {
    return currencyFormatter.format(value)
  }

  return `${numberFormatter.format(value)} ${unit}`
}
