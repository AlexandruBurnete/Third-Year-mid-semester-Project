import { useState } from 'react'
import {
  Alert, Button, Card, CardActions, CardContent, CircularProgress, Stack, TextField, Typography,
} from '@mui/material'
import { Link } from 'react-router-dom'
import { deleteFavourite, getFavourites, updateFavourite } from '../api/client.js'
import { useFetch } from '../hooks/useFetch.js'

function FavouriteCard({ item, onMessage, onRemoved }) {
  const [label, setLabel] = useState(item.label ?? '')
  const [busy, setBusy] = useState(false)
  const pair = `${item.from} to ${item.to}`

  async function run(action, success) {
    setBusy(true)
    onMessage(null)
    try {
      await action()
      onMessage({ severity: 'success', text: success })
      return true
    } catch (failure) {
      onMessage({ severity: 'error', text: failure.message })
      return false
    } finally {
      setBusy(false)
    }
  }

  function save(event) {
    event.preventDefault()
    run(() => updateFavourite(item.id, label), `Label saved for ${pair}.`)
  }

  async function remove() {
    if (await run(() => deleteFavourite(item.id), `${pair} removed.`)) onRemoved()
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" component="h2">{pair}</Typography>
        <Stack component="form" onSubmit={save} direction="row" spacing={1} sx={{ mt: 2 }}>
          <TextField fullWidth size="small" label={`Label for ${pair}`} value={label}
            onChange={(event) => setLabel(event.target.value)}
            slotProps={{ htmlInput: { maxLength: 50 } }} />
          <Button type="submit" disabled={busy}>Save</Button>
        </Stack>
      </CardContent>
      <CardActions>
        <Button component={Link} to={`/?from=${item.from}&to=${item.to}`}>Open</Button>
        <Button color="error" disabled={busy} aria-label={`Remove ${pair}`} onClick={remove}>
          Remove
        </Button>
      </CardActions>
    </Card>
  )
}

export default function FavoritesPage() {
  const { data, error, loading, retry } = useFetch(getFavourites)
  const [message, setMessage] = useState(null)

  return (
    <Stack spacing={2}>
      <Typography variant="h4" component="h1">Favourites</Typography>
      {message && <Alert severity={message.severity}>{message.text}</Alert>}
      {loading && <CircularProgress aria-label="Loading favourites" />}
      {error && (
        <Alert severity="error" action={<Button color="inherit" onClick={retry}>Retry</Button>}>
          {error}
        </Alert>
      )}
      {data?.length === 0 && <Typography>No favourite pairs yet.</Typography>}
      {data?.map((item) => (
        <FavouriteCard key={item.id} item={item} onMessage={setMessage} onRemoved={retry} />
      ))}
    </Stack>
  )
}
