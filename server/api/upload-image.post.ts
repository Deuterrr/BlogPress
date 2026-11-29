/** Authenticated multipart image upload endpoint forwarding validated files to Cloudinary. */
import { uploadImageToCloudinary } from '../utils/cloudinary'
import { enforceRateLimit } from '../utils/rateLimit'

export default defineEventHandler(async (event) => {
  await requireUserSession(event)
  enforceRateLimit(event, {
    keyPrefix: 'upload-image',
    maxRequests: 15,
    windowMs: 60_000,
  })

  const formData = await readMultipartFormData(event)
  const imagePart = formData?.find((part) => part.name === 'image')

  if (!imagePart?.data) {
    throw createError({
      statusCode: 400,
      statusMessage: 'No image file provided.',
    })
  }

  return uploadImageToCloudinary({
    data: imagePart.data,
    type: imagePart.type,
    filename: imagePart.filename,
  })
})
