'use server'

import { updateTag } from 'next/cache'
import { cookies } from 'next/headers'
import { updatePrice } from './bakery-api'
import { toBranch } from './branches'

export async function chooseBranch(formData: FormData) {
  const cookieStore = await cookies()
  cookieStore.set('branch', toBranch(formData.get('branch')))
}

export async function changePrice(formData: FormData) {
  // A real app checks who is calling before doing this
  const id = String(formData.get('id'))
  const price = Math.round(Number(formData.get('price')) * 100)
  if (!Number.isInteger(price) || price <= 0) return

  await updatePrice(id, price)
  updateTag('products')
}
