import { getCurrencies } from './frankfurter.js'
import { HttpError } from './middleware/errors.js'

function invalid(details) {
  return new HttpError(400, 'VALIDATION_ERROR', 'Invalid request', details)
}

function hasCodeFormat(value) {
  return typeof value === 'string' && /^[A-Z]{3}$/.test(value)
}

// Checks the format first, then that the provider knows both codes
export async function parsePair(from, to, names = ['from', 'to']) {
  const fields = [
    [names[0], from],
    [names[1], to],
  ]

  const badFormat = fields.filter(([, value]) => !hasCodeFormat(value))
  if (badFormat.length > 0) {
    throw invalid(
      badFormat.map(([field]) => ({ field, message: 'Must be 3 uppercase letters' })),
    )
  }

  const codes = new Set((await getCurrencies()).map((currency) => currency.code))
  const unknown = fields.filter(([, value]) => !codes.has(value))
  if (unknown.length > 0) {
    throw invalid(unknown.map(([field]) => ({ field, message: 'Unknown currency' })))
  }

  return { from, to }
}

// The amount is a string such as "100" or "10.50"
export function parseAmount(value) {
  const amount = typeof value === 'string' && /^\d+(\.\d{1,2})?$/.test(value) ? Number(value) : NaN

  if (!(amount > 0 && amount <= 1_000_000_000)) {
    throw invalid([
      {
        field: 'amount',
        message: 'Must be a string greater than 0, at most 1000000000, with at most 2 decimals',
      },
    ])
  }

  return value
}

// Positive integer received as text (query string or URL parameter)
export function parsePositiveInt(value, field, max = 2_147_483_647) {
  const number = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN

  if (!(number >= 1 && number <= max)) {
    throw invalid([{ field, message: `Must be an integer between 1 and ${max}` }])
  }

  return number
}

export function parseHistoryQuery(query) {
  const { page = '1', pageSize = '10', from, to, sort = 'createdAt', order = 'desc' } = query

  for (const [field, value] of Object.entries({ from, to })) {
    if (value !== undefined && !hasCodeFormat(value)) {
      throw invalid([{ field, message: 'Must be 3 uppercase letters' }])
    }
  }
  if (!['createdAt', 'amount'].includes(sort)) {
    throw invalid([{ field: 'sort', message: 'Must be createdAt or amount' }])
  }
  if (!['asc', 'desc'].includes(order)) {
    throw invalid([{ field: 'order', message: 'Must be asc or desc' }])
  }

  return {
    page: parsePositiveInt(page, 'page', 1_000_000),
    pageSize: parsePositiveInt(pageSize, 'pageSize', 50),
    from,
    to,
    sort,
    order,
  }
}

// Optional text of at most 50 characters; an empty label is saved as null
export function parseLabel(value) {
  if (value === null) return null

  const label = typeof value === 'string' ? value.trim() : undefined
  if (label === undefined || label.length > 50) {
    throw invalid([{ field: 'label', message: 'Must be a text of at most 50 characters' }])
  }

  return label || null
}
