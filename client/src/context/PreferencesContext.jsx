import { createContext, useContext } from 'react'
import { usePersistentReducer } from '../hooks/usePersistentReducer.js'
import { preferencesReducer } from './preferencesReducer.js'
import { loadPreferences } from './preferencesStorage.js'

const PreferencesContext = createContext(null)

export function PreferencesProvider({ children }) {
  const [state, dispatch] = usePersistentReducer(
    preferencesReducer, 'currency-preferences', loadPreferences,
  )
  return (
    <PreferencesContext.Provider value={{ ...state, dispatch }}>
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const context = useContext(PreferencesContext)
  if (!context) throw new Error('usePreferences must be used inside PreferencesProvider')
  return context
}