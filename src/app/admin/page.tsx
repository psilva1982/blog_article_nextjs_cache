import { changePrice } from '@/features/bakery/actions'
import { getMenu } from '@/features/bakery/bakery-api'
import { BakedAt } from '@/features/bakery/baked-at'

export default async function AdminPage() {
  const { data: products, bakedAt } = await getMenu()

  return (
    <main>
      <h1>Trocar preços</h1>
      {products.map((product) => (
        <form key={product.id} action={changePrice}>
          <input type="hidden" name="id" value={product.id} />
          <label>
            {product.name}
            <input
              name="price"
              type="number"
              min="0.01"
              step="0.01"
              defaultValue={(product.price / 100).toFixed(2)}
            />
          </label>
          <button>Salvar</button>
        </form>
      ))}
      <BakedAt time={bakedAt} />
    </main>
  )
}
