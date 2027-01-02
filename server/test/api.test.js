import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { after, before, beforeEach, describe, test } from 'node:test'
import { fileURLToPath } from 'node:url'

// The tests delete data, so they refuse to run on anything but a test database
const testUrl = process.env.TEST_DATABASE_URL
if (!testUrl || !new URL(testUrl).pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL must point to a database whose name ends in _test')
}
process.env.DATABASE_URL = testUrl

// Fake Frankfurter: 1 EUR = 5 RON. Set "provider" to simulate a failure
const realFetch = globalThis.fetch
let provider = 'ok'
globalThis.fetch = async (url, options) => {
  if (!String(url).startsWith('https://api.frankfurter.dev')) return realFetch(url, options)
  if (provider === 'down') return new Response('{}', { status: 500 })
  if (provider === 'timeout') throw new DOMException('Timed out', 'TimeoutError')
  if (String(url).endsWith('/currencies')) {
    return Response.json(
      ['EUR', 'RON', 'USD'].map((code) => ({ iso_code: code, name: code, type: 'currency' })),
    )
  }
  return Response.json(provider === 'malformed' ? {} : { rate: 5, date: '2026-12-30' })
}

let prisma
let server
let base

async function api(method, path, body) {
  const response = await realFetch(`${base}${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  return { status: response.status, body: await response.json().catch(() => null) }
}

const convert = (amount, from = 'EUR', to = 'RON') =>
  api('POST', '/conversions', { from, to, amount })

before(async () => {
  // Create or update the tables in the test database
  execSync('npx prisma migrate deploy', {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    stdio: 'inherit',
  })
  const { app } = await import('../src/app.js')
  ;({ prisma } = await import('../src/db.js'))
  await new Promise((resolve) => {
    server = app.listen(0, resolve)
  })
  base = `http://localhost:${server.address().port}/api`
})

// Every test starts from empty tables
beforeEach(async () => {
  provider = 'ok'
  await prisma.conversion.deleteMany()
  await prisma.favouritePair.deleteMany()
  await prisma.settings.deleteMany()
})

after(async () => {
  server?.close()
  await prisma?.$disconnect()
})

describe('favourites', () => {
  test('create, read, update and delete', async () => {
    const created = await api('POST', '/favourites', { from: 'EUR', to: 'RON', label: 'Trip' })
    assert.equal(created.status, 201)
    const { id } = created.body

    const list = await api('GET', '/favourites')
    assert.equal(list.body.length, 1)
    assert.equal(list.body[0].label, 'Trip')

    const updated = await api('PATCH', `/favourites/${id}`, { label: 'Holiday' })
    assert.equal(updated.body.label, 'Holiday')

    assert.equal((await api('DELETE', `/favourites/${id}`)).status, 204)
    assert.deepEqual((await api('GET', '/favourites')).body, [])
  })

  test('a duplicate pair gives 409', async () => {
    await api('POST', '/favourites', { from: 'EUR', to: 'RON' })
    const second = await api('POST', '/favourites', { from: 'EUR', to: 'RON' })
    assert.equal(second.status, 409)
  })

  test('an unknown currency gives 400 and a missing row gives 404', async () => {
    assert.equal((await api('POST', '/favourites', { from: 'EUR', to: 'XXX' })).status, 400)
    assert.equal((await api('PATCH', '/favourites/999999', { label: 'a' })).status, 404)
    assert.equal((await api('DELETE', '/favourites/999999')).status, 404)
  })
})

describe('conversions', () => {
  test('a conversion is calculated, saved and linked to the favourite', async () => {
    const favourite = await api('POST', '/favourites', { from: 'EUR', to: 'RON' })
    const created = await convert('10.50')

    assert.equal(created.status, 201)
    assert.equal(created.body.result, '52.5000')
    assert.equal(created.body.favouritePairId, favourite.body.id)
    assert.equal(await prisma.conversion.count(), 1)
  })

  test('the same currency gives rate 1', async () => {
    const created = await convert('100', 'EUR', 'EUR')
    assert.equal(created.body.rate, '1')
    assert.equal(created.body.result, '100.0000')
  })

  test('invalid amounts give 400 and save nothing', async () => {
    for (const amount of ['0', '-1', '10,5', '10.555', '1000000001', 100]) {
      assert.equal((await convert(amount)).status, 400, `amount ${amount}`)
    }
    assert.equal(await prisma.conversion.count(), 0)
  })

  test('delete one, then all', async () => {
    const first = await convert('1')
    await convert('2')

    assert.equal((await api('DELETE', `/conversions/${first.body.id}`)).status, 204)
    assert.equal((await api('DELETE', `/conversions/${first.body.id}`)).status, 404)
    assert.equal((await api('DELETE', '/conversions')).status, 204)
    assert.equal(await prisma.conversion.count(), 0)
  })

  test('history is paginated, filtered and sorted', async () => {
    await convert('30')
    await convert('10')
    await convert('20', 'USD', 'RON')

    const page = await api('GET', '/conversions?page=2&pageSize=2&sort=amount&order=asc')
    assert.equal(page.body.total, 3)
    assert.deepEqual(page.body.items.map((item) => item.amount), ['30.00'])

    const filtered = await api('GET', '/conversions?from=USD')
    assert.equal(filtered.body.total, 1)
    assert.equal(filtered.body.items[0].amount, '20.00')

    assert.equal((await api('GET', '/conversions?pageSize=51')).status, 400)
  })

  test('a provider failure saves nothing', async () => {
    for (const [failure, status] of [['down', 502], ['timeout', 504]]) {
      provider = failure
      assert.equal((await convert('100')).status, status, failure)
    }
    assert.equal(await prisma.conversion.count(), 0)
  })

  test('malformed provider data gives 502', async () => {
    provider = 'malformed'
    assert.equal((await convert('100')).status, 502)
    assert.equal(await prisma.conversion.count(), 0)
  })
})

describe('settings', () => {
  test('defaults are returned, then saved values', async () => {
    assert.deepEqual((await api('GET', '/settings')).body, { defaultFrom: 'EUR', defaultTo: 'RON' })

    await api('PUT', '/settings', { defaultFrom: 'USD', defaultTo: 'EUR' })
    assert.deepEqual((await api('GET', '/settings')).body, { defaultFrom: 'USD', defaultTo: 'EUR' })
  })
})
