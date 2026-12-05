export const initialState = { favorites: [], history: [] }

export function preferencesReducer(state, action) {
  switch (action.type) {
    case 'ADD_FAVORITE':
      if (state.favorites.some((item) => item.id === action.favorite.id)) return state
      return { ...state, favorites: [...state.favorites, action.favorite] }
    case 'REMOVE_FAVORITE':
      return { ...state, favorites: state.favorites.filter((item) => item.id !== action.id) }
    case 'ADD_HISTORY': {
      const [last, ...rest] = state.history
      const keys = ['from', 'to', 'amount', 'rate', 'rateDate']
      const same = last && keys.every((key) => last[key] === action.entry[key])
      const history = same
        ? [{ ...last, createdAt: action.entry.createdAt }, ...rest]
        : [action.entry, ...state.history].slice(0, 10)
      return { ...state, history }
    }
    case 'CLEAR_HISTORY':
      return { ...state, history: [] }
          case 'REMOVE_HISTORY':
      return { ...state, history: state.history.filter((item) => item.id !== action.id) }
    default:
      return state
  }
}   