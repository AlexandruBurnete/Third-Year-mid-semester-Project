import { Router } from 'express'
import { getRate } from '../frankfurter.js'
import { parsePair } from '../validation.js'

export const ratesRouter = Router()

// GET /api/rates?from=EUR&to=RON
ratesRouter.get('/', async (req, res) => {
  const { from, to } = await parsePair(req.query.from, req.query.to)
  const { rate, date } = await getRate(from, to)
  res.json({ from, to, rate, date })
})
