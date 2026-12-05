import { Button } from '@mui/material'
import { Star, StarBorder } from '@mui/icons-material'
import { usePreferences } from '../context/PreferencesContext.jsx'

export default function FavoriteButton({ from, to, disabled }) {
  const { favorites, dispatch } = usePreferences()
  const id = `${from}-${to}`
  const saved = favorites.some((item) => item.id === id)

  function toggle() {
    dispatch(saved
      ? { type: 'REMOVE_FAVORITE', id }
      : { type: 'ADD_FAVORITE', favorite: { id, from, to } })
  }

  return (
    <Button
      type="button"
      variant={saved ? 'contained' : 'outlined'}
      color={saved ? 'warning' : 'primary'}
      size="large"
      startIcon={saved ? <Star /> : <StarBorder />}
      onClick={toggle}
      disabled={disabled || !from || !to}
      sx={{ borderWidth: 2, bgcolor: saved ? undefined : 'background.paper' }}
    >
      {saved ? 'Remove from favourites' : 'Add to favourites'}
    </Button>
  )
}