import { fileURLToPath } from 'node:url'

process.loadEnvFile(fileURLToPath(new URL('../../.env', import.meta.url)))
const { prisma, Prisma } = await import('../src/db.js')

const favourites = [
  { fromCode: 'EUR', toCode: 'RON', label: 'Vacation' },
  { fromCode: 'USD', toCode: 'RON', label: 'Online shopping' },
  { fromCode: 'GBP', toCode: 'EUR', label: null },
]

// Demo rates, not real market data
const rates = { 'EUR-RON': '5.0912', 'USD-RON': '4.3625', 'GBP-EUR': '1.1538' }
const pairs = Object.keys(rates)
const amounts = ['100.00', '25.50', '1200.00', '10.00', '349.99']

async function main() {
  await prisma.settings.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, defaultFrom: 'EUR', defaultTo: 'RON' },
  })

  const ids = {}
  for (const favourite of favourites) {
    const { fromCode, toCode } = favourite
    const saved = await prisma.favouritePair.upsert({
      where: { fromCode_toCode: { fromCode, toCode } },
      update: {},
      create: favourite,
    })
    ids[`${fromCode}-${toCode}`] = saved.id
  }

  for (let i = 0; i < 15; i++) {
    const pair = pairs[i % pairs.length]
    const [fromCode, toCode] = pair.split('-')
    // A fixed timestamp identifies each demo row, so reruns add only missing ones
    const createdAt = new Date(Date.UTC(2026, 11, 1 + i, 10))
    const found = await prisma.conversion.findFirst({ where: { fromCode, toCode, createdAt } })
    if (found) continue

    const amount = new Prisma.Decimal(amounts[i % amounts.length])
    const rate = new Prisma.Decimal(rates[pair])
    await prisma.conversion.create({
      data: {
        fromCode,
        toCode,
        amount,
        rate,
        result: amount.times(rate).toDecimalPlaces(4),
        rateDate: new Date(Date.UTC(2026, 11, 1 + i)),
        favouritePairId: ids[pair],
        createdAt,
      },
    })
  }

  console.log('Seed finished')
}

try {
  await main()
} finally {
  await prisma.$disconnect()
}
