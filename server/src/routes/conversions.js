import { Router } from 'express'
import { Prisma, prisma } from '../db.js'
import { getRate } from '../frankfurter.js'
import {
  parseAmount,
  parseHistoryQuery,
  parsePair,
  parsePositiveInt,
} from '../validation.js'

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

// GET /api/conversions?page=1&pageSize=10&from=EUR&to=RON&sort=createdAt&order=desc
conversionsRouter.get('/', async (req, res) => {
  const { page, pageSize, from, to, sort, order } = parseHistoryQuery(req.query)
  // Prisma ignores a filter whose value is undefined
  const where = { fromCode: from, toCode: to }

  const [rows, total] = await prisma.$transaction([
    prisma.conversion.findMany({
      where,
      // The id keeps the order stable when two rows have the same value
      orderBy: [{ [sort]: order }, { id: order }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.conversion.count({ where }),
  ])

  res.json({ items: rows.map(toResponse), page, pageSize, total })
})

// DELETE /api/conversions/:id
conversionsRouter.delete('/:id', async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'id')
  // A missing row raises P2025, which the error handler turns into 404
  await prisma.conversion.delete({ where: { id } })
  res.status(204).end()
})

// DELETE /api/conversions
conversionsRouter.delete('/', async (req, res) => {
  await prisma.conversion.deleteMany()
  res.status(204).end()
})
