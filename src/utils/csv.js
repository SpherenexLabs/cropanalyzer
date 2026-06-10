import { numericColumns, requiredColumns } from '../data/plannerSchema'

const columnAliases = requiredColumns.reduce((aliases, column) => {
  aliases[normalizeKey(column)] = column
  return aliases
}, {})

function normalizeKey(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

function parseCsvLine(line) {
  const values = []
  let current = ''
  let inQuotes = false

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index]

    if (character === '"') {
      const nextCharacter = line[index + 1]

      if (inQuotes && nextCharacter === '"') {
        current += '"'
        index += 1
      } else {
        inQuotes = !inQuotes
      }
    } else if (character === ',' && !inQuotes) {
      values.push(current)
      current = ''
    } else {
      current += character
    }
  }

  values.push(current)
  return values.map((value) => value.trim())
}

export function parseCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (!lines.length) {
    throw new Error('The CSV file is empty.')
  }

  const headerRow = parseCsvLine(lines[0]).map((header) => {
    const normalized = normalizeKey(header)
    return columnAliases[normalized] ?? header
  })

  const missingColumns = requiredColumns.filter(
    (column) => !headerRow.includes(column),
  )

  if (missingColumns.length) {
    throw new Error(`Missing required columns: ${missingColumns.join(', ')}`)
  }

  return lines.slice(1).map((line) => {
    const values = parseCsvLine(line)
    return headerRow.reduce((row, header, index) => {
      row[header] = values[index] ?? ''
      return row
    }, {})
  })
}

export function hydrateDataset(rows) {
  const crops = []
  const issues = []
  let duplicatesRemoved = 0
  let invalidRows = 0
  const seen = new Set()

  rows.forEach((row, index) => {
    const cropName = String(row.Crop ?? '').trim()
    const seasonName = String(row.Season ?? '').trim()

    if (!cropName || !seasonName) {
      invalidRows += 1
      issues.push(`Row ${index + 2}: missing Crop or Season.`)
      return
    }

    const normalizedCrop = {
      Crop: cropName,
      Season: seasonName,
    }

    let isValidRow = true

    numericColumns.forEach((column) => {
      const parsedValue = Number(row[column])

      if (!Number.isFinite(parsedValue) || parsedValue < 0) {
        isValidRow = false
        issues.push(`Row ${index + 2}: invalid ${column} value.`)
      } else {
        normalizedCrop[column] = parsedValue
      }
    })

    if (!isValidRow) {
      invalidRows += 1
      return
    }

    const duplicateKey = `${cropName.toLowerCase()}::${seasonName.toLowerCase()}`

    if (seen.has(duplicateKey)) {
      duplicatesRemoved += 1
      return
    }

    seen.add(duplicateKey)
    crops.push(normalizedCrop)
  })

  if (!crops.length) {
    throw new Error('No valid crop rows were found in the uploaded CSV.')
  }

  return {
    crops,
    meta: {
      source: 'Uploaded CSV',
      rowCount: rows.length,
      validRows: crops.length,
      duplicatesRemoved,
      invalidRows,
      issues,
    },
  }
}
