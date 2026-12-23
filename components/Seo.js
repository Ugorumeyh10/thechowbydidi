import Head from 'next/head'
import { useRouter } from 'next/router'

export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'https://chowbydidihaus.com').replace(/\/$/, '')

// Search and link-preview tags. Every page names ITSELF as the main version,
// and preview images use a full address so WhatsApp and Instagram can load them.
export default function Seo({ title, description, image = '/og.jpg', imageAlt = 'Chowby Didi Haus smoky jollof rice', imageSize = [1200, 630], children }) {
  const { pathname } = useRouter()
  const url = SITE + (pathname === '/' ? '' : pathname)
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Chowby Didi Haus" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={SITE + image} />
      <meta property="og:image:width" content={String(imageSize[0])} />
      <meta property="og:image:height" content={String(imageSize[1])} />
      <meta property="og:image:alt" content={imageAlt} />
      <meta name="twitter:card" content="summary_large_image" />
      {children}
    </Head>
  )
}
