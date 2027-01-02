# Currency Converter

A full-stack app that converts amounts between currencies, shows the effective date of each rate and keeps a history in a database.

Rates are informational and may not match bank rates.

## Features
- Currency conversion with validation in the browser and on the server
- Conversion history with pagination, pair filter, sorting, single and full removal
- Favourite currency pairs with an editable label
- Default currencies stored in the database; 2 or 4 result decimals stored in the browser
- Loading, empty and error states
- Responsive layout and a skip link

## Tech stack
| Part | Technologies |
|---|---|
| Client | React, Vite, React Router, Material UI |
| Server | Node.js, Express 5, Prisma 7 |
| Database | PostgreSQL 19 (Docker Compose) |
| Tests | Node.js test runner |

Rates come from the [Frankfurter API](https://frankfurter.dev). No API key is needed.

## Setup
Requirements: Node.js 22.18 or newer, and Docker Desktop (running).

1. Install the dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and replace `change_me` with a password, in all three places.
3. Start the database:
   ```bash
   docker compose up -d --wait
   ```
4. Create the tables, generate the Prisma client and add the demo data:
   ```bash
   cd server
   npx prisma migrate deploy
   npx prisma generate
   node prisma/seed.js
   cd ..
   ```
5. Start the client and the server:
   ```bash
   npm run dev
   ```

The app runs at http://localhost:5173 and the API at http://localhost:3000. In development, Vite forwards `/api` requests to the server.

## Tests
With the database running:
```bash
npm test
```
The tests use the separate `currency_converter_test` database and a fake rate provider.

## Build
```bash
npm run build
```
This builds the client only. Deployment is not part of the project.

## API
| Method and path | Purpose |
|---|---|
| `GET /api/currencies` | List the currencies |
| `GET /api/rates?from=EUR&to=RON` | Current rate of a pair |
| `GET /api/conversions` | History: `page`, `pageSize` (max 50), `from`, `to`, `sort`, `order` |
| `POST /api/conversions` | Convert and save: `{ from, to, amount }` |
| `DELETE /api/conversions/:id` | Remove one conversion |
| `DELETE /api/conversions` | Clear the history |
| `GET /api/favourites` | List the favourites |
| `POST /api/favourites` | Add: `{ from, to, label? }` |
| `PATCH /api/favourites/:id` | Change the label: `{ label }` |
| `DELETE /api/favourites/:id` | Remove a favourite |
| `GET /api/settings` | Read the default currencies |
| `PUT /api/settings` | Save: `{ defaultFrom, defaultTo }` |

Errors have the form `{ "error": { "code", "message", "details" } }`. Money values are sent as strings.

## Project structure
```
client/   React app
server/   Express API, Prisma schema, migrations, seed and tests
docker/   Script that creates the test database
docs/     Project plan and screenshots
```

## Known limitations
- Conversion requires an internet connection.
- There is no authentication: everyone who reaches the API shares the same data.
- There is no rate cache and no historical chart.
- The tests cover the API, not the React interface.
- The production build warns about a chunk larger than 500 kB.
