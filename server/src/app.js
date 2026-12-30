import express from 'express'
import { errorHandler, notFound } from './middleware/errors.js'

export const app = express()

app.disable('x-powered-by')
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' })
})

// Keep these two last
app.use(notFound)
app.use(errorHandler)
