import { useEffect, useState } from 'react'
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material'
import ConverterForm from './ConverterForm.jsx'
import { useExchangeRate } from '../hooks/useExchangeRate.js'
import ResultCard from './ResultCard.jsx'
import { usePreferences } from '../context/PreferencesContext.jsx'

export default function ConverterPanel(props) {
  const [query, setQuery] = useState(null)
  const { data, error, loading, retry } = useExchangeRate(query)
  const { dispatch, settings } = usePreferences()

useEffect(() => {
  if (!data) return
  dispatch({
    type: 'ADD_HISTORY',
    entry: {
      id: crypto.randomUUID(),
      ...query,
      rate: data.rate,
      result: query.amount * data.rate,
      rateDate: data.date,
      createdAt: new Date().toISOString(),
    },
  })
}, [data, query, dispatch])

  return (
    <>
      <ConverterForm {...props} onSubmit={setQuery} onChange={() => setQuery(null)} />
      <Box aria-live="polite" sx={{ mt: 3 }}>
        {!query && <Typography>Enter an amount and press Convert.</Typography>}
        {loading && <CircularProgress aria-label="Loading rate" />}
        {error && (
          <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>
            {error}
          </Alert>
        )}
        {data && <ResultCard {...query} rate={data.rate} date={data.date} decimals={settings.decimals} />}
      </Box>
    </>
  )
}