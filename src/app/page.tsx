import { Suspense } from 'react'
import { Menu } from '@/features/bakery/menu'
import { Special } from '@/features/bakery/special'
import { Stock } from '@/features/bakery/stock'

export default function HomePage() {
  return (
    <main>
      {/* Static: no data, prerendered */}
      <h1>Padaria Cache</h1>

      {/* Cached: part of the prerendered HTML */}
      <Menu />

      {/* Depends on a cookie: the component streams, its data is cached */}
      <Suspense fallback={<p>Escolhendo o especial…</p>}>
        <Special />
      </Suspense>

      {/* Never cached: reaches the API on every request */}
      <Suspense fallback={<p>Contando os pães…</p>}>
        <Stock />
      </Suspense>
    </main>
  )
}
