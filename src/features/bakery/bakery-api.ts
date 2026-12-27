import { cacheLife, cacheTag } from 'next/cache'

const API_URL = process.env.API_URL ?? 'http://localhost:4000'

export type Product = { id: string; name: string; price: number }
type Batch<T> = { data: T; bakedAt: string }

async function request<T>(path: string, init?: RequestInit): Promise<Batch<T>> {
  const response = await fetch(`${API_URL}${path}`, init)
  if (!response.ok && response.status !== 404) {
    throw new Error(`Bakery API answered ${response.status} for ${path}`)
  }
  return response.json()
}

export async function getMenu() {
  'use cache'
  cacheLife('hours')
  cacheTag('products')
  return request<Product[]>('/products')
}

export async function getProduct(id: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('products', `product-${id}`)
  return request<Product | null>(`/products/${encodeURIComponent(id)}`)
}

export async function getSpecial(branch: string) {
  'use cache'
  cacheLife('batch')
  return request<{ name: string }>(`/specials?branch=${encodeURIComponent(branch)}`)
}

// No directive: every call reaches the API
export async function getStock() {
  return request<{ loaves: number }>('/stock')
}

export async function updatePrice(id: string, price: number) {
  return request<Product | null>(`/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ price }),
  })
}
