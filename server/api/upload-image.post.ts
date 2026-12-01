/** Authenticated multipart image upload endpoint forwarding validated files to Cloudinary. */
import { requireAuth } from '../utils/auth'
import { uploadImageToCloudinary } from '../utils/cloudinary'

export default defineEventHandler(async (event) => {
  await requireAuth(event)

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
