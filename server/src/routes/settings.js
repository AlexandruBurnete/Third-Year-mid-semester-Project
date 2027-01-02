import { Router } from 'express'
import { prisma } from '../db.js'
import { parsePair } from '../validation.js'

export const settingsRouter = Router()

// The table holds a single row, with id 1
function toResponse(row) {
  return { defaultFrom: row.defaultFrom, defaultTo: row.defaultTo }
}

// GET /api/settings
settingsRouter.get('/', async (req, res) => {
  const row = await prisma.settings.findUnique({ where: { id: 1 } })
  res.json(row ? toResponse(row) : { defaultFrom: 'EUR', defaultTo: 'RON' })
})

// PUT /api/settings  { defaultFrom, defaultTo }
settingsRouter.put('/', async (req, res) => {
  const { defaultFrom, defaultTo } = req.body ?? {}
  await parsePair(defaultFrom, defaultTo, ['defaultFrom', 'defaultTo'])

  const saved = await prisma.settings.upsert({
    where: { id: 1 },
    update: { defaultFrom, defaultTo },
    create: { id: 1, defaultFrom, defaultTo },
  })
  res.json(toResponse(saved))
})
