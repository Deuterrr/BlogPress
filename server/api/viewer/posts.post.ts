/**
 * Accepts unauthenticated guest viewer post submissions, saves them as unverified
 * drafts, and sends an email verification link before Super Admin publication.
 */
import { getDb, schema } from '../../db'
import { syncBlogTags } from '../../utils/blogs'
import { enforceRateLimit } from '../../utils/rateLimit'
import { issueViewerVerificationEmail } from '../../utils/verification'
import type { ViewerPostSubmitResponseDto } from '~~/shared/types/blog'
import { createViewerPostSchema } from '~~/shared/validation/blog'

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000

export default defineEventHandler(async (event): Promise<ViewerPostSubmitResponseDto> => {
  enforceRateLimit(event, {
    bucket: 'viewer-post',
    max: 5,
    windowMs: FIFTEEN_MINUTES_MS,
  })

  const body = await readBody(event)
  const parsed = createViewerPostSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid submission payload.',
    })
  }

  const db = getDb()
  const submitterEmail = parsed.data.submitterEmail.toLowerCase()

  const [inserted] = await db
    .insert(schema.blogs)
    .values({
      title: parsed.data.title,
      description: parsed.data.description,
      content: parsed.data.content,
      imageUrl: parsed.data.image,
      authorId: null,
      status: 'draft',
      source: 'viewer',
      isVerified: false,
      verifiedAt: null,
      publishedAt: null,
      publishedBy: null,
      submitterName: parsed.data.submitterName,
      submitterEmail,
      submitterOrg: parsed.data.submitterOrg || null,
    })
    .returning({ id: schema.blogs.id })

  if (!inserted) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to save post submission.',
    })
  }

  if (parsed.data.tags.length > 0) {
    await syncBlogTags(db, inserted.id, parsed.data.tags)
  }

  setResponseStatus(event, 201)

  return issueViewerVerificationEmail(db, {
    blogId: inserted.id,
    email: submitterEmail,
    submitterName: parsed.data.submitterName,
    postTitle: parsed.data.title,
    message:
      'Submission saved. Please check your email and click the verification link so a Super Admin can publish it.',
  })
})
