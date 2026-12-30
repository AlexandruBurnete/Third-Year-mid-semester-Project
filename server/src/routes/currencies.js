import { Router } from 'express'
import { getCurrencies } from '../frankfurter.js'

export const currenciesRouter = Router()

// GET /api/currencies
currenciesRouter.get('/', async (req, res) => {
  res.json(await getCurrencies())
})
