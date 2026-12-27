import type { Metadata } from 'next'
import Link from 'next/link'
import './globals.css'

export const metadata: Metadata = {
  title: 'Padaria Cache',
  description: 'Exemplo de cache no Next.js',
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="pt-BR">
      <body>
        <nav>
          <Link href="/">Vitrine</Link>
          <Link href="/admin">Preços</Link>
        </nav>
        {children}
      </body>
    </html>
  )
}
