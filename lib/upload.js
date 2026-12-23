// Prepares a file in the browser before sending. Phone photos are often 4–10 MB,
// but the host rejects requests over 4.5 MB, so photos are shrunk first. This
// also removes hidden data such as the GPS location where a photo was taken.
const MAX_BYTES = 3 * 1024 * 1024

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(String(r.result).split(',').pop())
  r.onerror = reject
  r.readAsDataURL(blob)
})

async function shrink(file) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const scale = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight))
    const c = document.createElement('canvas')
    c.width = Math.round(img.naturalWidth * scale)
    c.height = Math.round(img.naturalHeight * scale)
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(img, 0, 0, c.width, c.height)
    return await new Promise((resolve) => c.toBlob(resolve, 'image/jpeg', 0.85))
  } finally { URL.revokeObjectURL(url) }
}

export async function prepareUpload(file) {
  let blob = file
  if (file.type.startsWith('image/')) {
    try { blob = (await shrink(file)) || file } catch { /* send the original */ }
  }
  if (blob.size > MAX_BYTES) throw new Error('That file is too large (max 3 MB). Please send it on WhatsApp instead.')
  return { data: await toBase64(blob), name: file.name }
}
