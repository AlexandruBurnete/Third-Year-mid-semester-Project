const BASE_URL = 'https://api.frankfurter.dev/v2'

async function request(path, signal) {
  let response
  try {
    response = await fetch(`${BASE_URL}${path}`, { signal })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Network error. Check your connection.')
  }
  if (!response.ok) {
    throw new Error(`The rate service returned an error (${response.status}).`)
  }
  return response.json()
}

export async function getCurrencies(signal) {
  const data = await request('/currencies', signal)
  if (!Array.isArray(data)) throw new Error('Unexpected currency data.')
  return data
    .filter((item) => item.type === 'currency')
    .map((item) => ({ code: item.iso_code, name: item.name }))
    .sort((a, b) => a.code.localeCompare(b.code))
}

export async function getRate(from, to, signal) {
  const data = await request(`/rate/${from}/${to}`, signal)
  if (!Number.isFinite(data.rate) || !data.date) {
    throw new Error('Unexpected rate data.')
  }
  return { rate: data.rate, date: data.date }
}