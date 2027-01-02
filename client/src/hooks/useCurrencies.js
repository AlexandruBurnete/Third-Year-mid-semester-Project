import { getCurrencies } from '../api/client.js'
import { useFetch } from './useFetch.js'

export function useCurrencies() {
  return useFetch(getCurrencies)
}