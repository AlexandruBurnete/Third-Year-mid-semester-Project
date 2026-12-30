import { getCurrencies } from './frankfurter.js'
import { HttpError } from './middleware/errors.js'

function invalid(details) {
  return new HttpError(400, 'VALIDATION_ERROR', 'Invalid request', details)
}

function hasCodeFormat(value) {
  return typeof value === 'string' && /^[A-Z]{3}$/.test(value)
}

// Checks the format first, then that the provider knows both codes
export async function parsePair(from, to) {
  const fields = Object.entries({ from, to })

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
