import '../styles/app.css'
import Script from 'next/script'
import { Analytics } from '@vercel/analytics/next'
import { useRouter } from 'next/router'

export default function App({ Component, pageProps }) {
  const { pathname } = useRouter()
  // Privacy-friendly analytics — only loads if NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set.
  const plausibleDomain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN
  // Vercel visitor counts: no cookies. Set NEXT_PUBLIC_VERCEL_ANALYTICS=1 after
  // turning on Web Analytics for the project. The admin area is never counted.
  const vercel = process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === '1' && !pathname.startsWith('/admin')
  return (
    <>
      {plausibleDomain && !pathname.startsWith('/admin') && (
        <Script data-domain={plausibleDomain} src="https://plausible.io/js/script.js" strategy="afterInteractive" />
      )}
      <Component {...pageProps} />
      {vercel && <Analytics />}
    </>
  )
}
