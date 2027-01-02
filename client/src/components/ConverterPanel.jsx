import { useState } from 'react'
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material'
import ConverterForm from './ConverterForm.jsx'
import ResultCard from './ResultCard.jsx'
import { createConversion } from '../api/client.js'
import { usePreferences } from '../context/PreferencesContext.jsx'

const idle = { query: null, data: null, error: null, loading: false }

export default function ConverterPanel({ disabled, ...props }) {
  const [state, setState] = useState(idle)
  const { settings } = usePreferences()
  const { query, data, error, loading } = state

  // Called by the form and by Retry, never from an effect, so nothing is saved twice
  async function convert(nextQuery) {
    setState({ ...idle, query: nextQuery, loading: true })
    try {
      const saved = await createConversion(nextQuery)
      setState({ ...idle, query: nextQuery, data: saved })
    } catch (failure) {
      setState({ ...idle, query: nextQuery, error: failure.message })
    }
  }

  return (
    <>
      <ConverterForm
        {...props}
        disabled={disabled || loading}
        onSubmit={convert}
        onChange={() => setState(idle)}
      />
      <Box aria-live="polite" sx={{ mt: 3 }}>
        {!query && <Typography>Enter an amount and press Convert.</Typography>}
        {loading && <CircularProgress aria-label="Converting" />}
        {error && (
          <Alert severity="error" action={<Button color="inherit" onClick={() => convert(query)}>Retry</Button>}>
            {error}
          </Alert>
        )}
        {data && (
          <ResultCard
            amount={Number(data.amount)}
            from={data.from}
            to={data.to}
            rate={Number(data.rate)}
            result={Number(data.result)}
            date={data.rateDate}
            decimals={settings.decimals}
          />
        )}
      </Box>
    </>
  )
}
