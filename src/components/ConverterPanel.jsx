import { useState } from 'react'
import { Alert, Box, Button, CircularProgress, Typography } from '@mui/material'
import ConverterForm from './ConverterForm.jsx'
import { useExchangeRate } from '../hooks/useExchangeRate.js'

export default function ConverterPanel(props) {
  const [query, setQuery] = useState(null)
  const { data, error, loading, retry } = useExchangeRate(query)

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
        {data && <Typography>Rate: {data.rate} ({data.date})</Typography>}
      </Box>
    </>
  )
}