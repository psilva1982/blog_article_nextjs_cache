import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  cacheLife: {
    // Short on purpose, so you can watch it happen. Values in seconds.
    batch: { stale: 300, revalidate: 30, expire: 3600 },
  },
}

export default nextConfig
