import { useEffect, useState } from 'react'

export function useFetch(fetcher) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({})

  useEffect(() => {
    if (!fetcher) return
    const controller = new AbortController()

    fetcher(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({ fetcher, attempt, data, error: null })
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({ fetcher, attempt, data: null, error: error.message })
        }
      })

    return () => controller.abort()
  }, [fetcher, attempt])

  const isCurrent = result.fetcher === fetcher && result.attempt === attempt

  return {
    data: isCurrent ? result.data : null,
    error: isCurrent ? result.error : null,
    loading: Boolean(fetcher) && !isCurrent,
    retry: () => setAttempt((value) => value + 1),
  }
}