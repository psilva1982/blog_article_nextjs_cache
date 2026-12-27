// Builds and starts the app against its own oven, then watches who reaches it.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { after, before, beforeEach, test } from 'node:test'
import { setTimeout as sleep } from 'node:timers/promises'

const API = 'http://localhost:4100'
const APP = 'http://localhost:3100'
const env = { ...process.env, API_PORT: '4100', API_URL: API, REVALIDATE_SECRET: 'test' }

let oven, app
let ovenLog = ''

function run(...args) {
  return spawn(process.execPath, args, { env, stdio: ['ignore', 'pipe', 'inherit'] })
}

async function waitFor(url) {
  for (let i = 0; i < 100; i++) {
    if (await fetch(url).then(() => true, () => false)) return
    await sleep(100)
  }
  throw new Error(`${url} did not answer`)
}

async function startOven() {
  oven = run('api/server.mjs')
  oven.stdout.on('data', (chunk) => (ovenLog += chunk))
  await waitFor(`${API}/health`)
}

async function read(path, headers = {}) {
  const html = await (await fetch(APP + path, { headers })).text()
  return html.replace(/<script.*?<\/script>/gs, '').replace(/<!--.*?-->/g, '').replaceAll('\u00a0', ' ')
}

function bakedAt(html, heading) {
  return html.split(heading)[1].match(/Fornada das ([\d:]+)/)[1]
}

function requests(path) {
  return ovenLog.split('\n').filter((line) => line.endsWith(`GET ${path}`)).length
}

function patchPrice(id, price) {
  return fetch(`${API}/products/${id}`, { method: 'PATCH', body: JSON.stringify({ price }) })
}

function callWebhook(secret) {
  return fetch(`${APP}/api/revalidate`, {
    method: 'POST',
    headers: { 'x-revalidate-secret': secret },
  })
}

before(async () => {
  await startOven()
  const build = run('node_modules/next/dist/bin/next', 'build')
  build.stdout.resume()
  const [code] = await once(build, 'exit')
  assert.equal(code, 0, 'next build failed')
  app = run('node_modules/next/dist/bin/next', 'start', '-p', '3100')
  await waitFor(`${APP}/favicon.ico`)
})

beforeEach(() => {
  ovenLog = ''
})

after(() => {
  app?.kill()
  oven?.kill()
})

test('the menu comes from the cache, the stock never does', async () => {
  const first = await read('/')
  const second = await read('/')

  assert.equal(bakedAt(first, '<h2>Vitrine'), bakedAt(second, '<h2>Vitrine'))
  assert.equal(requests('/products'), 0)
  assert.equal(requests('/stock'), 2)
})

test('each branch has its own entry, shared by every visitor', async () => {
  const riverside = { cookie: 'branch=riverside' }
  assert.match(await read('/', riverside), /Rosca de coco/)
  assert.match(await read('/', riverside), /Rosca de coco/)
  assert.match(await read('/'), /Sonho de creme/)

  assert.equal(requests('/specials?branch=riverside'), 1)
})

test('an unlisted product is baked once, on the first visit', async () => {
  await read('/products/corn-cake')
  await read('/products/corn-cake')

  assert.equal(requests('/products/corn-cake'), 1)
})

test('the webhook refuses strangers', async () => {
  assert.equal((await callWebhook('wrong')).status, 401)
})

test('revalidateTag serves the old batch once while the new one bakes', async () => {
  await patchPrice('cheese-bread', 700)
  assert.match(await read('/'), /R\$ 6,00/) // nobody told Next.js

  await callWebhook('test')
  assert.match(await read('/'), /R\$ 6,00/) // stale, but it lights the oven
  await sleep(2000)
  assert.match(await read('/'), /R\$ 7,00/)
})

test('updateTag makes the next reader wait for the new batch', async () => {
  const admin = await read('/admin')
  const action = admin.match(/name="(\$ACTION_ID_\w+)"/)[1]
  const form = new FormData()
  form.set(action, '')
  form.set('id', 'cheese-bread')
  form.set('price', '8.50')

  const response = await fetch(`${APP}/admin`, { method: 'POST', body: form })
  assert.match(await response.text(), /value="8.50"/)
  assert.match(await read('/'), /R\$ 8,50/)
})

test('with the oven off, revalidateTag keeps the last good batch', async () => {
  await read('/admin') // store the page with the current price
  oven.kill()
  await once(oven, 'exit')
  await callWebhook('test')

  await read('/admin')
  await sleep(1000)
  assert.match(await read('/admin'), /value="8.50"/)
  await startOven()
})

test('a request-time entry is baked again after its revalidate time', async () => {
  const before = bakedAt(await read('/'), '<h2>Especial')
  assert.equal(bakedAt(await read('/'), '<h2>Especial'), before)

  await sleep(31_000) // the "batch" profile revalidates after 30 seconds
  assert.notEqual(bakedAt(await read('/'), '<h2>Especial'), before)
})
