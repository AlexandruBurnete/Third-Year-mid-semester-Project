import { Alert, Button, Stack, Typography } from '@mui/material'
import { useSearchParams } from 'react-router-dom'
import ConverterPanel from '../components/ConverterPanel.jsx'
import { useCurrencies } from '../hooks/useCurrencies.js'
import { usePreferences } from '../context/PreferencesContext.jsx'

export default function ConverterPage() {
  const { data, error, retry } = useCurrencies()
  const [params] = useSearchParams()
  const { settings } = usePreferences()
  const from = params.get('from') ?? settings.defaultFrom
  const to = params.get('to') ?? settings.defaultTo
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
        key={data ? `${initialFrom}-${initialTo}-${amount}` : 'loading'}
        initialAmount={amount}
        currencies={data ?? []}
        initialFrom={initialFrom}
        initialTo={initialTo}
        disabled={!data}
      />
      <Typography variant="body2" color="text.secondary">
        Rates are informational and may not match bank rates. Source: Frankfurter.
      </Typography>
    </Stack>
  )
}