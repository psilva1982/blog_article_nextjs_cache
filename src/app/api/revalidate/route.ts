import { revalidateTag } from 'next/cache'

export async function POST(request: Request) {
  const secret = process.env.REVALIDATE_SECRET
  if (!secret || request.headers.get('x-revalidate-secret') !== secret) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 })
  }

  revalidateTag('products', 'max')
  return Response.json({ revalidated: true })
}
