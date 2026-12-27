import Link from 'next/link'
import { BakedAt } from './baked-at'
import { getMenu } from './bakery-api'
import { formatPrice } from './format'

export async function Menu() {
  const { data: products, bakedAt } = await getMenu()

  return (
    <section>
      <h2>Vitrine</h2>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <Link href={`/products/${product.id}`}>{product.name}</Link>
            <span>{formatPrice(product.price)}</span>
          </li>
        ))}
      </ul>
      <BakedAt time={bakedAt} />
    </section>
  )
}
