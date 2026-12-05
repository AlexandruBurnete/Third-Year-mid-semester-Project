import { Button, Card, CardActions, CardContent, Stack, Typography } from '@mui/material'
import { Link } from 'react-router-dom'
import { usePreferences } from '../context/PreferencesContext.jsx'
import { formatAmount, formatDate } from '../utils/format.js'

export default function HistoryPage() {
  const { history, dispatch,settings } = usePreferences()

  function clear() {
    if (window.confirm('Clear all history?')) dispatch({ type: 'CLEAR_HISTORY' })
  }

  return (
    <Stack spacing={2}>
      <Typography variant="h4" component="h1">History</Typography>
      {history.length === 0 && <Typography>No calculations yet.</Typography>}
      {history.map((item) => (
        <Card key={item.id}>
          <CardContent>
            <Typography variant="h6" component="h2">
              {formatAmount(item.amount, item.from)} = {formatAmount(item.result, item.to, settings.decimals)}
            </Typography>
            <Typography variant="body2">Rate date: {formatDate(item.rateDate)}</Typography>
          </CardContent>
          <CardActions>
            <Button component={Link}
              to={`/?from=${item.from}&to=${item.to}&amount=${item.amount}`}
              aria-label={`Reuse ${item.amount} ${item.from} to ${item.to}`}>
              Reuse
            </Button>

                        <Button
              color="error"
              aria-label={`Remove ${item.amount} ${item.from} to ${item.to}`}
              onClick={() => dispatch({ type: 'REMOVE_HISTORY', id: item.id })}
            >
              Remove
            </Button>
          </CardActions>
        </Card>
      ))}
      {history.length > 0 && <Button color="error" onClick={clear}>Clear history</Button>}
    </Stack>
  )
}