# Currency Converter: Project Plan

## 1. Initial idea
**Problem:** a person wants to convert an amount quickly and know the date of the exchange rate.
**Users:** students, travellers, people who shop online in another currency.
**Goals:** correct and clear conversion, easy reuse of frequent pairs, good behaviour on mobile.
**Why this idea:** narrow scope, a free API with no key, and direct practice with forms, requests and persistence.

## 2. Scope
**Required:** amount, source and target currency; result, rate and effective date; swapping the pair; favourite pairs; local history; a notice that rates are informational and may differ from bank rates.
**Optional:** light/dark theme; historical chart (both left out, see section 11).
**Intentionally left out:** authentication, payments, backend, bank fees, cryptocurrencies and metals.
**Added during development:** a Settings page (default currencies and result decimals) and removal of single history entries.

## 3. User journey
1. Opens the app (default pair EUR → RON, or the pair chosen in Settings).
2. Enters the amount, picks the currencies and presses "Convert".
3. Sees the result, the unit rate and the rate date.
4. Swaps the pair or adds it to favourites.
5. From Favourites, opens a pair in the converter or removes it.
6. From History, reviews, reuses, or removes calculations (one at a time or all at once).
7. From Settings, chooses the default currencies and 2 or 4 result decimals.

## 4. App structure
| Route | Page | Responsibility |
|---|---|---|
| `/` | ConverterPage | Form and result; reads `?from=EUR&to=RON` |
| `/favorites` | FavoritesPage | List, open, remove |
| `/history` | HistoryPage | Last 10 calculations, reuse, single removal, clear all |
| `/settings` | SettingsPage | Default currencies and result decimals |
| `*` | NotFoundPage | Message and link back to the converter |

```
src/
  api/frankfurter.js
  components/  AppLayout, ConverterForm, ConverterPanel, CurrencySelect,
               FavoriteButton, ResultCard
  context/     PreferencesContext.jsx, preferencesReducer.js,
               preferencesStorage.js
  hooks/       useCurrencies.js, useExchangeRate.js
  pages/       ConverterPage, FavoritesPage, HistoryPage, SettingsPage,
               NotFoundPage
  utils/       parseAmount.js, format.js
  theme.js, App.jsx, main.jsx
```

**Shared state:** `PreferencesContext` with `useReducer` for favourites, history and settings. Actions: `ADD_FAVORITE`, `REMOVE_FAVORITE`, `ADD_HISTORY`, `REMOVE_HISTORY`, `CLEAR_HISTORY`, `UPDATE_SETTINGS`. Form state stays local. State is saved to `localStorage` automatically.

## 5. Data model
```js
// Favourite
{ id: "EUR-RON", from: "EUR", to: "RON" }

// History entry (values are examples only)
{ id: "uuid", from: "EUR", to: "RON", amount: 100, rate: 5,
  result: 500, rateDate: "2026-12-04", createdAt: "2026-12-04T12:00:00Z" }

// Settings
{ defaultFrom: "EUR", defaultTo: "RON", decimals: 2 } // decimals: 2 or 4
```
**Relations:** favourites and history use the currency codes returned by the API. History keeps the rate from the moment of the calculation.

**Validation:**
- the amount is required, a finite number, greater than 0, at most 1,000,000,000;
- a dot or a comma is accepted as the decimal separator, no thousands separators, at most 2 decimals;
- currencies must exist in the list; the same currency on both sides means rate 1;
- no duplicate favourites; history holds at most 10 entries;
- invalid data from `localStorage` is replaced with default values (including settings: invalid currency codes fall back to EUR/RON and decimals to 2).

## 6. Data source
Public API [Frankfurter v2](https://frankfurter.dev/), no key, so no `.env`.

| Request | Response used |
|---|---|
| `GET https://api.frankfurter.dev/v2/currencies` | list of `{ iso_code, name, symbol, type }`; we keep `type === "currency"` |
| `GET https://api.frankfurter.dev/v2/rate/EUR/RON` | `{ date, base, quote, rate }` |

Result = amount × `rate`. Rounding happens only at display time (`Intl.NumberFormat`, 2 or 4 decimals from Settings). The displayed date is `date` from the response, not the computer's date.

| State | Behaviour |
|---|---|
| Loading | progress indicator, button disabled |
| Success | card with result, rate and date |
| Empty | prompt for the first conversion; empty lists are explained |
| Error | clear message and a "Retry" button (network, 404, 422, 503) |

Old requests are cancelled with `AbortController`. An old result is hidden when the amount or the pair changes.

## 7. Interface
```
Desktop and mobile (/)
+-------------------------------------+
| Converter  Favourites  History  Set.|
+-------------------------------------+
| Amount   [ 100              ]       |
| From     [ EUR v ]                  |
|             [ swap ]                |
| To       [ RON v ]                  |
| [ Convert ]                         |
| [ Add to favourites ]               |
|-------------------------------------|
| Result, unit rate, rate date        |
| Rates are informational             |
+-------------------------------------+
```
On `md` screens and larger, the currencies and the swap button sit on one row. On mobile they stack in one column, and the navigation links are arranged 2×2.

**Material UI:** AppBar, Container, Card, TextField, Autocomplete, Button, IconButton, List, Alert, CircularProgress, Snackbar, custom theme with `ThemeProvider`.

## 8. Accessibility
- visible labels for all fields; `inputMode="decimal"`;
- submit with Enter and full keyboard navigation;
- "Skip to content" link;
- `aria-label` on icon buttons and on per-entry Remove buttons;
- a single `h1` per page, `nav` and `main` elements;
- errors linked to the field; result announced through `aria-live="polite"`;
- minimum 4.5:1 text contrast; information does not rely on colour alone.

## 9. Test plan
- amounts: empty, 0, negative, text, `10,5`, `10.555`, over the limit;
- swap; same currency; quickly changing the pair;
- offline, then "Retry";
- duplicate favourites, removal, persistence after reload;
- the 11th conversion removes the oldest one;
- removing a single history entry, clearing the whole history;
- Settings persist after reload and apply to the Converter and History;
- corrupted `localStorage`; non-existent route; invalid URL parameters;
- 360 px width; keyboard only; `npm run build`.

## 10. Task breakdown (approx. 24 h)
| Step | Hours | Suggested commit message |
|---|---|---|
| Plan | 2 | `Add initial project plan` |
| Vite setup, MUI, theme, routes | 3 | `Set up routes and theme` |
| API and hooks | 3 | `Add Frankfurter API client and hooks` |
| Form and validation | 4 | `Add converter form with validation` |
| Result and request states | 2 | `Add rate result and request states` |
| Context, favourites, history | 4 | `Add favourites and recent history` |
| Responsive layout and accessibility | 3 | `Improve mobile layout and accessibility` |
| Testing, README, screenshots | 3 | `Add README and completion evidence` |

## 11. Changes during development
| Date | Decision | Reason |
|---|---|---|
| 2026-12-04 | Conversion runs on button click or Enter (confirmed) | Clear control and fewer requests |
| 2026-12-04 | After swapping, the result is hidden until the next submit | Requests start only from the form |
| 2026-12-04 | Invalid URL parameters: fall back to EUR → RON and show an explanatory Alert | The user learns why the pair changed |
| 2026-12-04 | A calculation identical to the last one (pair, amount, rate, date) only updates the time | Avoids consecutive duplicates |
| 2026-12-04 | If the currency list fails to load: form disabled, error shown with "Retry"; favourites and history stay accessible | No fallback list to maintain |
| 2026-12-04 | New route `/settings` (SettingsPage): default currencies and 2 or 4 decimals, kept in Context and `localStorage` (action `UPDATE_SETTINGS`) | Two useful preferences, separate from the converter |
| 2026-12-04 | On startup, URL parameters take priority, then the default currencies from settings; `SET_LAST_PAIR` is no longer needed | Avoids two competing sources for the initial pair |
| 2026-12-04 | After the required features and settings, only polishing remains; no dark theme and no chart | Time for testing and understanding the code |
| 2026-12-04 | English interface, en-GB format | Consistent with the requirements and the currency names from the API |
| 2026-12-04 | Teal theme, Roboto font | Own visual identity and readable text |
| 2026-12-05 | More visible favourite button, with a star | It was hard to see and had been placed inside the Convert button |
| 2026-12-05 | Remove a single entry from history | The user can delete only unwanted calculations |
| 2026-12-05 | Favourites are removed only from the Favourites page | Avoids accidental deletion from the Converter |
| 2026-12-05 | Settings are saved immediately | Less code and nothing to forget |
| 2026-12-05 | 2x2 navigation on phones | All links stay visible, with no extra menu |
| 2026-12-06 | Plan translated into English and sections 3, 4, 5, 7, 8 and 9 updated to match the final app | The document now reflects what was actually built |

## 12. Completion evidence
- [x] Desktop screenshot
- [x] Mobile screenshot
- [x] Short comparison between plan and result: Settings and single-entry history removal were added, while the dark theme and the chart were left out.

## 13. Full-stack extension (added 2026-12-23)
Sections 1-12 describe the frontend-only version. This section extends it and, where they differ, replaces them: the backend is now in scope.

### 13.1 Scope and user journey
**Must have:** local Express 5 API, PostgreSQL 19, Prisma 7; currencies and rates through `/api`; favourite pairs (create, read, edit label, delete); paginated, filterable, sortable conversion history; default currencies stored in the database; tests; one command that starts client and server.
**Optional:** `rate_cache`, historical chart.
**Excluded:** authentication, payments, deployment.

**Main journey:** choose pair and amount, press Convert, the server fetches the rate, calculates and saves the conversion, React shows the result, the user finds it in History.

### 13.2 Relational model
| Table | Columns | Constraints and indexes |
|---|---|---|
| `favourite_pairs` | `id` int, `from_code` char(3), `to_code` char(3), `label` varchar(50) null, `created_at`, `updated_at` | PK `id`; unique (`from_code`, `to_code`) |
| `conversion_history` | `id` int, `from_code` char(3), `to_code` char(3), `amount` numeric(14,2), `rate` numeric(24,12), `result` numeric(24,4), `rate_date` date, `favourite_pair_id` int null, `created_at`, `updated_at` | PK `id`; FK to `favourite_pairs` ON DELETE SET NULL; check `amount` > 0 and `rate` > 0; indexes on `created_at`, (`from_code`, `to_code`), `favourite_pair_id` |
| `settings` | `id` int, `default_from` char(3), `default_to` char(3), `updated_at` | PK `id`, check `id` = 1 (single row) |

`favourite_pair_id` is set when the pair is already a favourite at the time of the conversion.
Result decimals (2 or 4) stay in `localStorage` as a display preference.

### 13.3 API contract
| Method and path | Input | Success | Errors |
|---|---|---|---|
| GET `/api/currencies` | - | 200 list | 502, 504 |
| GET `/api/rates` | query `from`, `to` | 200 `{ from, to, rate, date }` | 400, 502, 504 |
| GET `/api/conversions` | query `page`, `pageSize` (max 50), `from`, `to`, `sort` (`createdAt`, `amount`), `order` | 200 `{ items, page, pageSize, total }` | 400 |
| POST `/api/conversions` | `{ from, to, amount }` | 201 conversion | 400, 502, 504 |
| DELETE `/api/conversions/:id` | path `id` | 204 | 400, 404 |
| DELETE `/api/conversions` | - | 204 | - |
| GET `/api/favourites` | - | 200 list | - |
| POST `/api/favourites` | `{ from, to, label? }` | 201 favourite | 400, 409 |
| PATCH `/api/favourites/:id` | `{ label }` | 200 favourite | 400, 404 |
| DELETE `/api/favourites/:id` | path `id` | 204 | 400, 404 |
| GET `/api/settings` | - | 200 settings | - |
| PUT `/api/settings` | `{ defaultFrom, defaultTo }` | 200 settings | 400 |

Every endpoint can also return 500. Error format: `{ "error": { "code", "message", "details" } }`. Money values are sent as strings in JSON.

### 13.4 External data flow
React calls Express; Express calls Frankfurter v2 (timeout 5 s), checks the response shape and normalizes it. For a conversion, the result is calculated with Prisma `Decimal`, then saved and returned. No cache in the first version. The same currency on both sides gives rate 1 with today's date (UTC), without a provider call.

### 13.5 Validation
The client keeps immediate feedback. The server is authoritative: currency codes are three uppercase letters and exist in the provider list; `amount` is a string with at most 2 decimals, greater than 0, at most 1,000,000,000; `id` and `page` are positive integers. The database constraints are the last line of defence.

### 13.6 Failure cases
| Case | Response |
|---|---|
| Invalid value | 400 |
| Missing row | 404 |
| Duplicate favourite | 409 |
| Provider error, rate limit or malformed data | 502, nothing saved |
| Provider timeout | 504, nothing saved |
| Database error | 500, no internal details |

### 13.7 Interface and accessibility
Routes and layout stay as in sections 4 and 7. History gets pagination, a pair filter and sorting; Favourites gets an editable label. New controls have visible labels, work from the keyboard and report success or errors in text. Conversions are saved by the submit action, not by an effect, to avoid duplicate rows.

### 13.8 Tasks and tests
**Order:** plan, move the app to `client/`, database (Compose, schema, migration, seed), API, integration (Vite proxy), tests, documentation.
**Tests (isolated database, provider mocked):** create, read, update and delete favourites; create and delete conversions; 400, 404, 409; history pagination and filtering; provider failure saves nothing; tests can be repeated.
**Evidence:** passing tests, fresh clone set up from the README, screenshots.

### 13.9 Changes from the frontend version
| Change | Reason |
|---|---|
| History is no longer limited to 10 entries, and identical consecutive calculations are all kept | Pagination replaces the limit |
| Data saved earlier in `localStorage` is not migrated | Demonstration data comes from the seed |