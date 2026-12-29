import { useCallback } from 'react'
import { getRate } from '../api/frankfurter.js'
import { useFetch } from './useFetch.js'

export function useExchangeRate(query) {
  const fetcher = useCallback(
    (signal) => getRate(query.from, query.to, signal),
    [query],
  )
  return useFetch(query ? fetcher : null)
}