import { BakedAt } from './baked-at'
import { getStock } from './bakery-api'

export async function Stock() {
  const { data, bakedAt } = await getStock()

  return (
    <section>
      <h2>Agora no balcão</h2>
      <p>{data.loaves} pães franceses</p>
      <BakedAt time={bakedAt} />
    </section>
  )
}
