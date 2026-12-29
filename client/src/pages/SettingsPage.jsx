import { Alert, Button, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material'
import CurrencySelect from '../components/CurrencySelect.jsx'
import { usePreferences } from '../context/PreferencesContext.jsx'
import { useCurrencies } from '../hooks/useCurrencies.js'

export default function SettingsPage() {
  const { settings, dispatch } = usePreferences()
  const { data, error, loading, retry } = useCurrencies()

  const update = (changes) => dispatch({ type: 'UPDATE_SETTINGS', changes })

  return (
    <Stack spacing={2}>
      <Typography variant="h4" component="h1">Settings</Typography>
      <Typography>Changes are saved automatically.</Typography>
      {loading && <CircularProgress aria-label="Loading currencies" />}
      {error && (
        <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>
          {error}
        </Alert>
      )}
      {data && (
        <>
          <CurrencySelect label="Default source currency" options={data}
            value={settings.defaultFrom}
            onChange={(code) => code && update({ defaultFrom: code })} />
          <CurrencySelect label="Default target currency" options={data}
            value={settings.defaultTo}
            onChange={(code) => code && update({ defaultTo: code })} />
        </>
      )}
      <TextField select label="Result decimals" value={settings.decimals}
        onChange={(event) => update({ decimals: Number(event.target.value) })}>
        <MenuItem value={2}>2 decimals</MenuItem>
        <MenuItem value={4}>4 decimals</MenuItem>
      </TextField>
    </Stack>
  )
}