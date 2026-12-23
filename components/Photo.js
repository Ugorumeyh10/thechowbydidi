import MEDIA from '../lib/media.json'

const nameOf = (src) => src.replace(/^\/media\/|\.jpg$/g, '')

export const posterFor = (src) => {
  const m = MEDIA[nameOf(src)]
  return m ? `/media/${nameOf(src)}-${m.sizes[0]}.webp` : src
}

// Serves the smallest WebP that fits the screen, with the original JPG as a
// fallback. New photos work too: without an entry in media.json the JPG is used.
export default function Photo({ src, alt, sizes = '100vw', priority = false, ...rest }) {
  const name = nameOf(src)
  const m = MEDIA[name]
  const img = (
    <img src={src} alt={alt} width={m?.w} height={m?.h} decoding="async"
      loading={priority ? undefined : 'lazy'} fetchPriority={priority ? 'high' : undefined} {...rest} />
  )
  if (!m) return img
  return (
    <picture>
      <source type="image/webp" sizes={sizes} srcSet={m.sizes.map((w) => `/media/${name}-${w}.webp ${w}w`).join(', ')} />
      {img}
    </picture>
  )
}
