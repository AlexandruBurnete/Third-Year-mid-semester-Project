import { app } from './app.js'
import { prisma } from './db.js'

const port = process.env.PORT ?? 3000

app.listen(port, (error) => {
  if (error) throw error
  console.log(`API running on http://localhost:${port}`)
})

async function shutdown() {
  await prisma.$disconnect()
  process.exit(0)
}

process.once('SIGINT', shutdown)
process.once('SIGTERM', shutdown)
