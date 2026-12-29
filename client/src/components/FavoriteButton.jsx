import { Button } from '@mui/material'
import { Star, StarBorder } from '@mui/icons-material'
import { usePreferences } from '../context/PreferencesContext.jsx'

export default function FavoriteButton({ from, to, disabled }) {
  const { favorites, dispatch } = usePreferences()
  const id = `${from}-${to}`
  const saved = favorites.some((item) => item.id === id)

  return (
    <Button
      type="button"
      variant="outlined"
      size="large"
      startIcon={saved ? <Star /> : <StarBorder />}
      onClick={() => dispatch({ type: 'ADD_FAVORITE', favorite: { id, from, to } })}
      disabled={disabled || saved || !from || !to}
      sx={{ borderWidth: 2, bgcolor: 'background.paper' }}
    >
      {saved ? 'Saved in favourites' : 'Add to favourites'}
    </Button>
  )
}