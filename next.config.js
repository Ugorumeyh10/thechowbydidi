/** @type {import('next').NextConfig} */
const dev = process.env.NODE_ENV !== 'production'

const csp = [
  "default-src 'self'",
  // Next needs eval only for hot reload while developing.
  `script-src 'self' https://plausible.io${dev ? " 'unsafe-eval' 'unsafe-inline'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self'",
  "font-src 'self'",
  `connect-src 'self' https://plausible.io${dev ? ' ws:' : ''}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ')

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { unoptimized: true },
  async headers() {
    const priv = [
      { key: 'Cache-Control', value: 'no-store' },
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
    ]
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
        ],
      },
      { source: '/fonts/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/media/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800, stale-while-revalidate=2592000' }] },
      { source: '/admin', headers: priv },
      { source: '/api/:path*', headers: priv },
    ]
  },
  async redirects() {
    // One address for the site, so search engines don't see two copies.
    return [{
      source: '/:path*',
      has: [{ type: 'host', value: 'www.chowbydidihaus.com' }],
      destination: 'https://chowbydidihaus.com/:path*',
      permanent: true,
    }]
  },
}
module.exports = nextConfig
