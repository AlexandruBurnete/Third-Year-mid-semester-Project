// Only the display preference stays in the browser; the rest is in the database
export const initialState = {
  settings: { decimals: 2 },
}

export function preferencesReducer(state, action) {
  switch (action.type) {
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.changes } }
    default:
      return state
  }
}
