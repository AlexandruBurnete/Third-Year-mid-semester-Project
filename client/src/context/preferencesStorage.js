import { initialState } from './preferencesReducer.js'

export function loadPreferences(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    return { settings: { decimals: saved?.settings?.decimals === 4 ? 4 : 2 } }
  } catch {
    return initialState
  }
}
