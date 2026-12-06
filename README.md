# Currency Converter

A React app that converts amounts between currencies and shows the effective date of each rate.

Rates are informational and may not match bank rates.

## Features
- Currency conversion with input validation
- Swapping the source and target currencies
- Favourite currency pairs
- History of the last 10 calculations, with single or full removal
- Default currencies and 2 or 4 result decimals
- Loading, empty and error states
- Responsive layout and a skip link

## Tech stack
React, Vite, React Router, Material UI

## Data source
[Frankfurter API](https://frankfurter.dev). No API key is needed.

## Run locally
```bash
npm install
npm run dev
```

## Production build
```bash
npm run build
npm run preview
```

## Routes
| Route | Page |
|---|---|
| `/` | Converter |
| `/favorites` | Favourite pairs |
| `/history` | Recent calculations |
| `/settings` | Settings |
| any other | Not found |

## State and storage
- Form values are local component state.
- Favourites, history and settings use Context with `useReducer`.
- They are saved in `localStorage`.
- `useFetch` handles loading, errors, retry and request cancellation.
- `usePersistentReducer` saves the Context state to `localStorage`.

## Known limitations
- Conversion requires an internet connection.
- Data is stored only in the current browser.
- The production build warns about a chunk larger than 500 kB.
- There are no automated tests or historical charts.