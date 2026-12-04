import { getCurrencies } from '../api/frankfurter.js'
import { useFetch } from './useFetch.js'

export function useCurrencies() {
  return useFetch(getCurrencies)
}