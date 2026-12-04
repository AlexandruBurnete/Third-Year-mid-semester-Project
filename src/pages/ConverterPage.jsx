import { Alert, Button, CircularProgress, Typography } from '@mui/material'
import { useCurrencies } from '../hooks/useCurrencies.js'

export default function ConverterPage() {
  const { data, error, loading, retry } = useCurrencies()

  return (
    <>
      <Typography variant="h4" component="h1" gutterBottom>
        Currency Converter
      </Typography>
      {loading && <CircularProgress aria-label="Loading currencies" />}
      {error && (
        <Alert
          severity="error"
          action={<Button color="inherit" onClick={retry}>Retry</Button>}
        >
          {error}
        </Alert>
      )}
      {data && <Typography>{data.length} currencies loaded.</Typography>}
    </>
  )
}