import Link from 'next/link'
import { Suspense } from 'react'
import { BakedAt } from '@/features/bakery/baked-at'
import { getMenu, getProduct } from '@/features/bakery/bakery-api'
import { formatPrice } from '@/features/bakery/format'

export async function generateStaticParams() {
  const { data: products } = await getMenu()
  return products.slice(0, 2).map(({ id }) => ({ id }))
}

export default function ProductPage({ params }: PageProps<'/products/[id]'>) {
  return (
    <main>
      <Link href="/">← Voltar à vitrine</Link>
      <Suspense fallback={<p>Buscando na cozinha…</p>}>
        <Product params={params} />
      </Suspense>
    </main>
  )
}

async function Product({ params }: Pick<PageProps<'/products/[id]'>, 'params'>) {
  const { id } = await params
  const { data: product, bakedAt } = await getProduct(id)

  if (!product) return <p>Este não sai do nosso forno.</p>

  return (
    <section>
      <h1>{product.name}</h1>
      <p>{formatPrice(product.price)}</p>
      <BakedAt time={bakedAt} />
    </section>
  )
}
