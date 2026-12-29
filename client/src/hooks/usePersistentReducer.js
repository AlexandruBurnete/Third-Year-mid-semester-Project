import { useEffect, useReducer } from 'react'

export function usePersistentReducer(reducer, key, load) {
  const [state, dispatch] = useReducer(reducer, key, load)

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch {
      // Storage can be unavailable; the app still works in memory.
    }
  }, [key, state])

  return [state, dispatch]
}