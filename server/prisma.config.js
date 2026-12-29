import { fileURLToPath } from 'node:url'
import { defineConfig, env } from 'prisma/config'

process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)))

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'node prisma/seed.js' },
  datasource: { url: env('DATABASE_URL') },
})
