import { Router } from 'express'
import { prisma } from '../db.js'
import { parseLabel, parsePair, parsePositiveInt } from '../validation.js'

export const favouritesRouter = Router()

function toResponse(row) {
  return {
    id: row.id,
    from: row.fromCode,
    to: row.toCode,
    label: row.label,
    createdAt: row.createdAt.toISOString(),
  }
}

// GET /api/favourites
favouritesRouter.get('/', async (req, res) => {
  const rows = await prisma.favouritePair.findMany({ orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] })
  res.json(rows.map(toResponse))
})

// POST /api/favourites  { from, to, label? }
favouritesRouter.post('/', async (req, res) => {
  const body = req.body ?? {}
  const label = parseLabel(body.label ?? null)
  const { from, to } = await parsePair(body.from, body.to)

  // A duplicate pair raises P2002, which the error handler turns into 409
  const saved = await prisma.favouritePair.create({
    data: { fromCode: from, toCode: to, label },
  })
  res.status(201).json(toResponse(saved))
})

// PATCH /api/favourites/:id  { label }
favouritesRouter.patch('/:id', async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'id')
  const label = parseLabel(req.body?.label)
  const saved = await prisma.favouritePair.update({ where: { id }, data: { label } })
  res.json(toResponse(saved))
})

// DELETE /api/favourites/:id
favouritesRouter.delete('/:id', async (req, res) => {
  const id = parsePositiveInt(req.params.id, 'id')
  await prisma.favouritePair.delete({ where: { id } })
  res.status(204).end()
})
