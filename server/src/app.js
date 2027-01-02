import express from 'express'
import { errorHandler, notFound } from './middleware/errors.js'
import { conversionsRouter } from './routes/conversions.js'
import { currenciesRouter } from './routes/currencies.js'
import { favouritesRouter } from './routes/favourites.js'
import { ratesRouter } from './routes/rates.js'
import { settingsRouter } from './routes/settings.js'

export const app = express()

app.disable('x-powered-by')
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/currencies', currenciesRouter)
app.use('/api/rates', ratesRouter)
app.use('/api/conversions', conversionsRouter)
app.use('/api/favourites', favouritesRouter)
app.use('/api/settings', settingsRouter)

// Keep these two last
app.use(notFound)
app.use(errorHandler)
