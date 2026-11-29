/**
 * Rate-limited Cloudinary cover upload endpoint for unauthenticated viewer submissions.
 */
import { uploadImageToCloudinary } from '../../utils/cloudinary'
import { enforceRateLimit } from '../../utils/rateLimit'

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000

export default defineEventHandler(async (event) => {
  enforceRateLimit(event, {
    bucket: 'viewer-upload',
    max: 10,
    windowMs: FIFTEEN_MINUTES_MS,
  })

  const formData = await readMultipartFormData(event)
  const imagePart = formData?.find((part) => part.name === 'image')

  if (!imagePart?.data) {
    throw createError({
      statusCode: 400,
      statusMessage: 'No image file provided.',
    })
  }

  return uploadImageToCloudinary(
    {
      data: imagePart.data,
      type: imagePart.type,
      filename: imagePart.filename,
    },
    'blogpress/viewer',
  )
})
