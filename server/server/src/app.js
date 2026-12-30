import express from 'express'
import { errorHandler, notFound } from './middleware/errors.js'
import { conversionsRouter } from './routes/conversions.js'
import { currenciesRouter } from './routes/currencies.js'
import { ratesRouter } from './routes/rates.js'

export const app = express()

app.disable('x-powered-by')
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

app.use('/api/currencies', currenciesRouter)
app.use('/api/rates', ratesRouter)
app.use('/api/conversions', conversionsRouter)

// Keep these two last
app.use(notFound)
app.use(errorHandler)
