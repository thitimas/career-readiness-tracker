import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',

  // Prisma v7's generated client uses node: imports and import.meta.url.
  // Turbopack can't bundle these — treat them as external Node.js modules.
  serverExternalPackages: ['@prisma/client', '@prisma/adapter-pg', 'pg'],

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ]
  },
}

export default nextConfig
