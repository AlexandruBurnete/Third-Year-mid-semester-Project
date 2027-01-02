import { useState } from 'react'
import { Alert, Button, CircularProgress, MenuItem, Stack, TextField, Typography } from '@mui/material'
import CurrencySelect from '../components/CurrencySelect.jsx'
import { usePreferences } from '../context/PreferencesContext.jsx'
import { useCurrencies } from '../hooks/useCurrencies.js'
import { useFetch } from '../hooks/useFetch.js'
import { getSettings, saveSettings } from '../api/client.js'

export default function SettingsPage() {
  const { settings, dispatch } = usePreferences()
  const { data, error, loading, retry } = useCurrencies()

  const stored = useFetch(getSettings)
  const [changed, setChanged] = useState(null)
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)
  const defaults = changed ?? stored.data

  async function update(changes) {
    setSaving(true)
    setMessage(null)
    try {
      setChanged(await saveSettings({ ...defaults, ...changes }))
      setMessage({ severity: 'success', text: 'Settings saved.' })
    } catch (failure) {
      setMessage({ severity: 'error', text: failure.message })
    } finally {
      setSaving(false)
    }
  }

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
      {message && <Alert severity={message.severity}>{message.text}</Alert>}
      {stored.error && (
        <Alert severity="error" action={<Button color="inherit" onClick={stored.retry}>Retry</Button>}>
          {stored.error}
        </Alert>
      )}
      {data && defaults && (
        <>
          <CurrencySelect label="Default source currency" options={data}
            value={defaults.defaultFrom} disabled={saving}
            onChange={(code) => code && update({ defaultFrom: code })} />
          <CurrencySelect label="Default target currency" options={data}
            value={defaults.defaultTo} disabled={saving}
            onChange={(code) => code && update({ defaultTo: code })} />
        </>
      )}
      <TextField select label="Result decimals" value={settings.decimals}
        onChange={(event) =>
          dispatch({ type: 'UPDATE_SETTINGS', changes: { decimals: Number(event.target.value) } })}>
        <MenuItem value={2}>2 decimals</MenuItem>
        <MenuItem value={4}>4 decimals</MenuItem>
      </TextField>
    </Stack>
  )
}