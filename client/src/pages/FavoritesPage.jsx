import { Button, Card, CardActions, CardContent, Stack, Typography } from '@mui/material'
import { Link } from 'react-router-dom'
import { usePreferences } from '../context/PreferencesContext.jsx'

export default function FavoritesPage() {
  const { favorites, dispatch } = usePreferences()

  return (
    <Stack spacing={2}>
      <Typography variant="h4" component="h1">Favourites</Typography>
      {favorites.length === 0 && <Typography>No favourite pairs yet.</Typography>}
      {favorites.map(({ id, from, to }) => (
        <Card key={id}>
          <CardContent>
            <Typography variant="h6" component="h2">{from} to {to}</Typography>
          </CardContent>
          <CardActions>
            <Button component={Link} to={`/?from=${from}&to=${to}`}>Open</Button>
            <Button color="error" aria-label={`Remove ${from} to ${to}`}
              onClick={() => dispatch({ type: 'REMOVE_FAVORITE', id })}>
              Remove
            </Button>
          </CardActions>
        </Card>
      ))}
    </Stack>
  )
}