/**
 * Transactional email helper backed by Resend with a local console fallback.
 * Sends verification links for unauthenticated viewer submissions.
 */
import { Resend } from 'resend'

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/**
 * Dispatches a viewer post verification email via Resend when configured,
 * or prints a clickable verification link to the server console for local dev.
 */
export async function sendViewerPostVerificationEmail(params: {
  to: string
  submitterName: string
  postTitle: string
  verifyUrl: string
}): Promise<{ provider: 'resend' | 'console' }> {
  const config = useRuntimeConfig()
  const apiKey = (config.resendApiKey || process.env.RESEND_API_KEY || '').trim()
  const fromEmail =
    (config.resendFromEmail || process.env.RESEND_FROM_EMAIL || '').trim()
    || 'BlogPress <onboarding@resend.dev>'

  if (!apiKey) {
    console.info(
      [
        '',
        '================ BlogPress Local Email Fallback ================',
        `To        : ${params.to}`,
        `Recipient : ${params.submitterName}`,
        `Post      : ${params.postTitle}`,
        `Verify URL: ${params.verifyUrl}`,
        '================================================================',
        '',
      ].join('\n'),
    )
    return { provider: 'console' }
  }

  const resend = new Resend(apiKey)
  const safeName = escapeHtml(params.submitterName)
  const safeTitle = escapeHtml(params.postTitle)
  const safeUrl = escapeHtml(params.verifyUrl)

  const { error } = await resend.emails.send({
    from: fromEmail,
    to: params.to,
    subject: 'Verify your BlogPress campus submission',
    html: [
      '<div style="font-family: Georgia, serif; color: #171717; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e4dfd5; background: #faf8f4;">',
      '<p style="font-family: monospace; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #5c5a55; margin: 0 0 12px;">BlogPress Editorial</p>',
      '<h1 style="font-size: 24px; font-weight: 500; margin: 0 0 16px; color: #1b324b;">Verify your article submission</h1>',
      `<p style="font-family: sans-serif; font-size: 15px; line-height: 1.6; margin: 0 0 12px;">Hi ${safeName},</p>`,
      `<p style="font-family: sans-serif; font-size: 15px; line-height: 1.6; margin: 0 0 20px;">Confirm your email address so our Super Admin team can review and publish your submission: <strong>${safeTitle}</strong>.</p>`,
      `<p style="margin: 0 0 24px;"><a href="${safeUrl}" style="display: inline-block; padding: 12px 22px; background: #1b324b; color: #ffffff; text-decoration: none; font-family: sans-serif; font-size: 14px; font-weight: 600;">Verify Submission</a></p>`,
      `<p style="font-family: sans-serif; font-size: 12px; color: #5c5a55; margin: 0;">Or open this link in your browser:<br /><a href="${safeUrl}" style="color: #1b324b; word-break: break-all;">${safeUrl}</a></p>`,
      '</div>',
    ].join(''),
    text: `Hi ${params.submitterName},\n\nVerify your BlogPress submission "${params.postTitle}" by opening:\n${params.verifyUrl}\n\nThis link expires in 24 hours.`,
  })

  if (error) {
    console.error('Resend email error:', error)
    throw createError({
      statusCode: 502,
      statusMessage: 'Failed to dispatch verification email. Please try again later.',
    })
  }

  return { provider: 'resend' }
}
