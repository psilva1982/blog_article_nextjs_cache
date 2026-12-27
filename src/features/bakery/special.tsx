import { cookies } from 'next/headers'
import { BakedAt } from './baked-at'
import { getSpecial } from './bakery-api'
import { chooseBranch } from './actions'
import { BRANCHES, toBranch } from './branches'

export async function Special() {
  // Read the cookie outside the cached function, pass only what matters
  const branch = toBranch((await cookies()).get('branch')?.value)
  const { data, bakedAt } = await getSpecial(branch)

  return (
    <section>
      <h2>Especial da unidade {BRANCHES[branch]}</h2>
      <p>{data.name}</p>
      <BakedAt time={bakedAt} />
      <form action={chooseBranch}>
        {Object.entries(BRANCHES).map(([id, label]) => (
          <button key={id} name="branch" value={id} disabled={id === branch}>
            {label}
          </button>
        ))}
      </form>
    </section>
  )
}
