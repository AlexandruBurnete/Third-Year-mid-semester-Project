import { Alert, Button, Stack, Typography } from '@mui/material'
import { useSearchParams } from 'react-router-dom'
import ConverterPanel from '../components/ConverterPanel.jsx'
import { getSettings } from '../api/client.js'
import { useCurrencies } from '../hooks/useCurrencies.js'
import { useFetch } from '../hooks/useFetch.js'

export default function ConverterPage() {
  const { data, error, retry } = useCurrencies()
  const [params] = useSearchParams()
  const settings = useFetch(getSettings)
  const from = params.get('from') ?? settings.data?.defaultFrom ?? 'EUR'
  const to = params.get('to') ?? settings.data?.defaultTo ?? 'RON'
  // If the settings cannot be loaded, the form still works with EUR and RON
  const ready = Boolean(data) && !settings.loading
  const amount = params.get('amount') ?? ''
  const exists = (code) => data?.some((currency) => currency.code === code)
  const invalid = Boolean(data) && !(exists(from) && exists(to))
  const initialFrom = invalid ? 'EUR' : from
  const initialTo = invalid ? 'RON' : to

  return (
    <Stack spacing={3}>
      <Typography variant="h4" component="h1">Currency Converter</Typography>
      {error && (
        <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>
          {error}
        </Alert>
      )}
      {invalid && (
        <Alert severity="warning">Unknown currency in the address. Showing EUR to RON.</Alert>
      )}
      <ConverterPanel
        key={ready ? `${initialFrom}-${initialTo}-${amount}` : 'loading'}
        initialAmount={amount}
        currencies={data ?? []}
        initialFrom={initialFrom}
        initialTo={initialTo}
        disabled={!ready}
      />
      <Typography variant="body2" color="text.secondary">
        Rates are informational and may not match bank rates. Source: Frankfurter.
      </Typography>
    </Stack>
  )
}