import { HttpError } from './middleware/errors.js'

const BASE_URL = 'https://api.frankfurter.dev/v2'

function unavailable() {
  return new HttpError(502, 'RATES_UNAVAILABLE', 'The exchange rate service is unavailable')
}

// All calls to Frankfurter go through this function
async function request(path) {
  try {
    const response = await fetch(`${BASE_URL}${path}`, { signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw new Error(`Frankfurter answered ${response.status}`)
    return await response.json()
  } catch (error) {
    console.error(error)
    if (error.name === 'TimeoutError') {
      throw new HttpError(504, 'RATES_TIMEOUT', 'The exchange rate service did not answer in time')
    }
    throw unavailable()
  }
}

export async function getCurrencies() {
  const data = await request('/currencies')
  if (!Array.isArray(data)) throw unavailable()

  const currencies = data
    .filter((item) => item?.type === 'currency')
    .map((item) => ({ code: item.iso_code, name: item.name }))

  const valid = currencies.every(
    ({ code, name }) => typeof code === 'string' && typeof name === 'string',
  )
  if (!valid || currencies.length === 0) throw unavailable()

  return currencies.sort((a, b) => a.code.localeCompare(b.code))
}

export async function getRate(from, to) {
  // Same currency: no rate request, today's date in UTC
  if (from === to) return { rate: 1, date: new Date().toISOString().slice(0, 10) }

  const data = await request(`/rate/${from}/${to}`)
  const { rate, date } = data ?? {}
  if (!Number.isFinite(rate) || rate <= 0 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw unavailable()
  }

  return { rate, date }
}
