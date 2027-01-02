import { useState } from 'react'
import { Alert, Button, Stack } from '@mui/material'
import { Star, StarBorder } from '@mui/icons-material'
import { createFavourite, getFavourites } from '../api/client.js'
import { useFetch } from '../hooks/useFetch.js'

export default function FavoriteButton({ from, to, disabled }) {
  const { data, error, retry } = useFetch(getFavourites)
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState(null)
  const saved = data?.some((item) => item.from === from && item.to === to)

  async function add() {
    setSaving(true)
    setFailure(null)
    try {
      await createFavourite({ from, to })
      retry()
    } catch (problem) {
      setFailure(problem.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Stack spacing={1}>
      <Button
        type="button"
        variant="outlined"
        size="large"
        startIcon={saved ? <Star /> : <StarBorder />}
        onClick={add}
        disabled={disabled || saving || !data || saved || !from || !to}
        sx={{ borderWidth: 2, bgcolor: 'background.paper' }}
      >
        {saved ? 'Saved in favourites' : 'Add to favourites'}
      </Button>
      {(failure || error) && <Alert severity="error">{failure || error}</Alert>}
    </Stack>
  )
}
