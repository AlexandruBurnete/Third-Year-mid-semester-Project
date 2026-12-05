import { initialState } from './preferencesReducer.js'

const isCode = (value) => /^[A-Z]{3}$/.test(value)
const isPair = (item) => item && typeof item.id === 'string' && isCode(item.from) && isCode(item.to)
const isEntry = (item) =>
  isPair(item) &&
  [item.amount, item.rate, item.result].every(Number.isFinite) &&
  !Number.isNaN(Date.parse(item.rateDate)) &&
  !Number.isNaN(Date.parse(item.createdAt))

export function loadPreferences(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    return {
      favorites: Array.isArray(saved?.favorites) ? saved.favorites.filter(isPair) : [],
      history: Array.isArray(saved?.history) ? saved.history.filter(isEntry).slice(0, 10) : [],
              settings: {
        defaultFrom: isCode(saved?.settings?.defaultFrom) ? saved.settings.defaultFrom : 'EUR',
        defaultTo: isCode(saved?.settings?.defaultTo) ? saved.settings.defaultTo : 'RON',
        decimals: saved?.settings?.decimals === 4 ? 4 : 2,
      },
    }
  } catch {
    return initialState
  }
}