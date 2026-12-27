// The oven: a slow API that logs every request it receives.
import { createServer } from 'node:http'

const PORT = Number(process.env.API_PORT ?? 4000)
const DELAY_MS = 800

const products = new Map([
  ['sourdough', { id: 'sourdough', name: 'Pão de fermentação natural', price: 2800 }],
  ['cheese-bread', { id: 'cheese-bread', name: 'Pão de queijo', price: 600 }],
  ['corn-cake', { id: 'corn-cake', name: 'Broa de milho', price: 900 }],
])

const specials = {
  downtown: 'Sonho de creme',
  riverside: 'Rosca de coco',
}

function route(method, path, query, body) {
  const id = path.match(/^\/products\/([\w-]+)$/)?.[1]

  if (method === 'GET' && path === '/products') return [...products.values()]
  if (method === 'GET' && id) return products.get(id)
  if (method === 'GET' && path === '/specials') return { name: specials[query.get('branch')] }
  if (method === 'GET' && path === '/stock') return { loaves: 10 + Math.floor(Math.random() * 90) }
  if (method === 'PATCH' && products.has(id) && Number.isInteger(body.price)) {
    products.set(id, { ...products.get(id), price: body.price })
    return products.get(id)
  }
}

createServer(async (request, response) => {
  const url = new URL(request.url, `http://localhost:${PORT}`)
  const chunks = await request.toArray()
  const body = chunks.length > 0 ? JSON.parse(Buffer.concat(chunks)) : {}

  console.log(`🔥 ${new Date().toLocaleTimeString()} ${request.method} ${request.url}`)
  await new Promise((resolve) => setTimeout(resolve, DELAY_MS))

  const data = route(request.method, url.pathname, url.searchParams, body)
  response.writeHead(data ? 200 : 404, { 'content-type': 'application/json' })
  response.end(JSON.stringify({ data: data ?? null, bakedAt: new Date().toISOString() }))
}).listen(PORT, () => console.log(`Oven is hot at http://localhost:${PORT}`))
