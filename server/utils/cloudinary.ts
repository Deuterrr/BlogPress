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

export async function uploadImageToCloudinary(
  file: {
    data: Uint8Array
    type?: string
    filename?: string
  },
  folder = 'blogpress',
): Promise<{ secure_url: string }> {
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
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${cloudinaryApiSecret}`
  const signature = createHash('sha1').update(signaturePayload).digest('hex')

  const form = new FormData()
  const blobBytes = new Uint8Array(file.data)
  form.append('file', new Blob([blobBytes], { type: mime }), file.filename || 'upload')
  form.append('api_key', cloudinaryApiKey)
  form.append('timestamp', String(timestamp))
  form.append('folder', folder)
  form.append('signature', signature)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudinaryCloudName}/image/upload`,
    {
      method: 'POST',
      body: form,
    },
  )

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    console.error('Cloudinary upload error:', response.status, detail)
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
