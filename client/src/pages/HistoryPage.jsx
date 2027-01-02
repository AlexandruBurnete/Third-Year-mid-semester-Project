import { useCallback, useState } from 'react'
import {
  Alert, Button, Card, CardActions, CardContent, CircularProgress,
  MenuItem, Pagination, Stack, TextField, Typography,
} from '@mui/material'
import { Link } from 'react-router-dom'
import CurrencySelect from '../components/CurrencySelect.jsx'
import { clearConversions, deleteConversion, getConversions } from '../api/client.js'
import { usePreferences } from '../context/PreferencesContext.jsx'
import { useCurrencies } from '../hooks/useCurrencies.js'
import { useFetch } from '../hooks/useFetch.js'
import { formatAmount, formatDate } from '../utils/format.js'

const PAGE_SIZE = 10

const sortOptions = {
  newest: { label: 'Newest first', sort: 'createdAt', order: 'desc' },
  oldest: { label: 'Oldest first', sort: 'createdAt', order: 'asc' },
  largest: { label: 'Largest amount', sort: 'amount', order: 'desc' },
  smallest: { label: 'Smallest amount', sort: 'amount', order: 'asc' },
}

export default function HistoryPage() {
  const { settings } = usePreferences()
  const { data: currencies } = useCurrencies()
  const [filters, setFilters] = useState({ page: 1, from: '', to: '', sortBy: 'newest' })
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  const { page, from, to, sortBy } = filters

  const fetcher = useCallback(
    (signal) => {
      const { sort, order } = sortOptions[sortBy]
      return getConversions({ page, pageSize: PAGE_SIZE, from, to, sort, order }, signal)
    },
    [page, from, to, sortBy],
  )
  const { data, error, loading, retry } = useFetch(fetcher)

  // A new filter or sort order starts again from the first page
  const update = (changes) => {
    setMessage(null)
    setFilters((current) => ({ ...current, page: 1, ...changes }))
  }

  async function remove(action, success, nextPage) {
    setBusy(true)
    setMessage(null)
    try {
      await action()
      setMessage({ severity: 'success', text: success })
      if (nextPage === page) retry()
      else setFilters((current) => ({ ...current, page: nextPage }))
    } catch (failure) {
      setMessage({ severity: 'error', text: failure.message })
    } finally {
      setBusy(false)
    }
  }

  function removeOne(id) {
    // Removing the only entry of a page moves back one page
    const nextPage = data.items.length === 1 && page > 1 ? page - 1 : page
    remove(() => deleteConversion(id), 'Conversion removed.', nextPage)
  }

  function clear() {
    if (window.confirm('Clear all history, including entries hidden by the filters?')) {
      remove(clearConversions, 'History cleared.', 1)
    }
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h4" component="h1">History</Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
        <CurrencySelect label="From" value={from} options={currencies ?? []}
          disabled={!currencies} onChange={(code) => update({ from: code })} />
        <CurrencySelect label="To" value={to} options={currencies ?? []}
          disabled={!currencies} onChange={(code) => update({ to: code })} />
        <TextField select fullWidth label="Sort by" value={sortBy}
          onChange={(event) => update({ sortBy: event.target.value })}>
          {Object.entries(sortOptions).map(([value, option]) => (
            <MenuItem key={value} value={value}>{option.label}</MenuItem>
          ))}
        </TextField>
      </Stack>

      {message && <Alert severity={message.severity}>{message.text}</Alert>}
      {loading && <CircularProgress aria-label="Loading history" />}
      {error && (
        <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>
          {error}
        </Alert>
      )}
      {data?.total === 0 && (
        <Typography>{from || to ? 'No conversions match the filters.' : 'No calculations yet.'}</Typography>
      )}

      {data?.items.map((item) => (
        <Card key={item.id}>
          <CardContent>
            <Typography variant="h6" component="h2">
              {formatAmount(Number(item.amount), item.from)} = {formatAmount(Number(item.result), item.to, settings.decimals)}
            </Typography>
            <Typography variant="body2">Rate date: {formatDate(item.rateDate)}</Typography>
          </CardContent>
          <CardActions>
            <Button component={Link}
              to={`/?from=${item.from}&to=${item.to}&amount=${item.amount}`}
              aria-label={`Reuse ${item.amount} ${item.from} to ${item.to}`}>
              Reuse
            </Button>
            <Button color="error" disabled={busy}
              aria-label={`Remove ${item.amount} ${item.from} to ${item.to}`}
              onClick={() => removeOne(item.id)}>
              Remove
            </Button>
          </CardActions>
        </Card>
      ))}

      {data && data.total > PAGE_SIZE && (
        <Pagination page={page} count={Math.ceil(data.total / PAGE_SIZE)}
          onChange={(event, value) => update({ page: value })} />
      )}
      {data && data.total > 0 && (
        <Button color="error" disabled={busy} onClick={clear}>Clear history</Button>
      )}
    </Stack>
  )
}
