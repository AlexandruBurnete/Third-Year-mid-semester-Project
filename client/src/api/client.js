// All requests go to our own Express API, through the Vite proxy
async function request(path, options) {
  let response
  try {
    response = await fetch(`/api${path}`, options)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new Error('Network error. Check your connection.')
  }

  // The body can be missing, for example when the server is stopped
  const body = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(body?.error?.message ?? 'The server is not available.')
  }
  return body
}

export function getCurrencies(signal) {
  return request('/currencies', { signal })
}

// The server fetches the rate, calculates the result and saves it
export function createConversion({ from, to, amount }) {
  return request('/conversions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, amount: amount.toFixed(2) }),
  })
}

export function getConversions(params, signal) {
  // Empty filters are left out of the address
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value))
  return request(`/conversions?${query}`, { signal })
}

export function deleteConversion(id) {
  return request(`/conversions/${id}`, { method: 'DELETE' })
}

export function clearConversions() {
  return request('/conversions', { method: 'DELETE' })
}

const json = (method, data) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data),
})

export function getFavourites(signal) {
  return request('/favourites', { signal })
}

export function createFavourite(pair) {
  return request('/favourites', json('POST', pair))
}

export function updateFavourite(id, label) {
  return request(`/favourites/${id}`, json('PATCH', { label }))
}

export function deleteFavourite(id) {
  return request(`/favourites/${id}`, { method: 'DELETE' })
}

export function getSettings(signal) {
  return request('/settings', { signal })
}

export function saveSettings(settings) {
  return request('/settings', json('PUT', settings))
}
