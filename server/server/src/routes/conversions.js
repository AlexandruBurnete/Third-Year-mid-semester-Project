import { Router } from 'express'
import { Prisma, prisma } from '../db.js'
import { getRate } from '../frankfurter.js'
import { parseAmount, parsePair } from '../validation.js'

export const conversionsRouter = Router()

// Shape of a conversion in the API: money values are strings
function toResponse(row) {
  return {
    id: row.id,
    from: row.fromCode,
    to: row.toCode,
    amount: row.amount.toFixed(2),
    rate: row.rate.toFixed(),
    result: row.result.toFixed(4),
    rateDate: row.rateDate.toISOString().slice(0, 10),
    favouritePairId: row.favouritePairId,
    createdAt: row.createdAt.toISOString(),
  }
}

// POST /api/conversions  { from, to, amount }
conversionsRouter.post('/', async (req, res) => {
  const body = req.body ?? {}
  const amount = new Prisma.Decimal(parseAmount(body.amount))
  const { from, to } = await parsePair(body.from, body.to)

  // If the provider fails, getRate throws and nothing is saved
  const current = await getRate(from, to)
  const rate = new Prisma.Decimal(current.rate).toDecimalPlaces(12)

  const favourite = await prisma.favouritePair.findUnique({
    where: { fromCode_toCode: { fromCode: from, toCode: to } },
  })

  const saved = await prisma.conversion.create({
    data: {
      fromCode: from,
      toCode: to,
      amount,
      rate,
      result: amount.times(rate).toDecimalPlaces(4),
      rateDate: new Date(current.date),
      favouritePairId: favourite?.id ?? null,
    },
  })

  res.status(201).json(toResponse(saved))
})
