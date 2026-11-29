/**
 * Zero-dependency signed Cloudinary image uploader for Nitro server routes.
 * Validates MIME type and payload size before forwarding to Cloudinary.
 */
import { createHash } from 'node:crypto'

const ALLOWED_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
])

const MAX_IMAGE_BYTES = 5 * 1024 * 1024 // 5 MB upload cap
const CLOUDINARY_TIMEOUT_MS = 15_000 // Bounds outbound media upload wait

export async function uploadImageToCloudinary(file: {
  data: Uint8Array
  type?: string
  filename?: string
}): Promise<{ secure_url: string }> {
  const mime = file.type || ''
  if (!ALLOWED_IMAGE_MIMES.has(mime)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Unsupported image format. Allowed types: JPEG, PNG, GIF, WebP.',
    })
  }

  if (file.data.byteLength === 0 || file.data.byteLength > MAX_IMAGE_BYTES) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Image file must be non-empty and under 5 MB.',
    })
  }

  const config = useRuntimeConfig()
  const { cloudinaryCloudName, cloudinaryApiKey, cloudinaryApiSecret } = config

  if (!cloudinaryCloudName || !cloudinaryApiKey || !cloudinaryApiSecret) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Cloudinary credentials are not configured on the server.',
    })
  }

  const timestamp = Math.floor(Date.now() / 1000)
  const folder = 'blogpress'
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${cloudinaryApiSecret}`
  const signature = createHash('sha1').update(signaturePayload).digest('hex')

  const form = new FormData()
  const blobBytes = new Uint8Array(file.data)
  form.append('file', new Blob([blobBytes], { type: mime }), file.filename || 'upload')
  form.append('api_key', cloudinaryApiKey)
  form.append('timestamp', String(timestamp))
  form.append('folder', folder)
  form.append('signature', signature)

  let response: Response
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/image/upload`,
      {
        method: 'POST',
        body: form,
        signal: AbortSignal.timeout(CLOUDINARY_TIMEOUT_MS),
      },
    )
  } catch (err) {
    const errName = (err as { name?: string })?.name
    if (errName === 'TimeoutError' || errName === 'AbortError') {
      throw createError({
        statusCode: 504,
        statusMessage: 'Image upload to Cloudinary timed out.',
      })
    }
    throw createError({
      statusCode: 502,
      statusMessage: 'Unable to reach Cloudinary.',
    })
  }

  if (!response.ok) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Image upload to Cloudinary failed.',
    })
  }

  const payload = (await response.json()) as { secure_url?: string }
  if (!payload.secure_url) {
    throw createError({
      statusCode: 502,
      statusMessage: 'Cloudinary response did not include a secure URL.',
    })
  }

  return { secure_url: payload.secure_url }
}
