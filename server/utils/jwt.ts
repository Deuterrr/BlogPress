/**
 * Stateless HS256 JWT signing and verification helpers powered by jose.
 * Used exclusively on the Nitro server to back httpOnly authentication cookies.
 */
import { SignJWT, jwtVerify } from 'jose'
import type { UserRole } from '~~/shared/types/blog'

export const AUTH_COOKIE_NAME = 'blogpress_auth'
export const AUTH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

const JWT_ISSUER = 'blogpress'
const JWT_AUDIENCE = 'blogpress-web'
const MIN_JWT_SECRET_LENGTH = 16

export interface AuthTokenPayload {
  sub: string
  email: string
  role: UserRole
}

function getJwtSecretKey(): Uint8Array {
  const config = useRuntimeConfig()
  const rawSecret = (config.jwtSecret || process.env.JWT_SECRET || '').trim()

  // SECURITY: Refuse short or missing secrets so forged tokens cannot be accepted.
  if (rawSecret.length < MIN_JWT_SECRET_LENGTH) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Authentication secret is not configured. Set JWT_SECRET in .env.',
    })
  }

  return new TextEncoder().encode(rawSecret)
}

/**
 * Signs an HS256 JWT containing minimal identity and role claims for cookie storage.
 */
export async function signAuthToken(payload: AuthTokenPayload): Promise<string> {
  const secretKey = getJwtSecretKey()

  return new SignJWT({
    email: payload.email,
    role: payload.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(payload.sub)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${AUTH_TOKEN_TTL_SECONDS}s`)
    .sign(secretKey)
}

/**
 * Verifies an HS256 JWT and validates expected subject, email, and role claims.
 * Returns null for missing, expired, malformed, or tampered tokens.
 */
export async function verifyAuthToken(token: string): Promise<AuthTokenPayload | null> {
  if (!token) return null

  try {
    const secretKey = getJwtSecretKey()
    const { payload } = await jwtVerify(token, secretKey, {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    })

    const sub = typeof payload.sub === 'string' ? payload.sub : ''
    const email = typeof payload.email === 'string' ? payload.email : ''
    const role = payload.role === 'super_admin' || payload.role === 'author' ? payload.role : null

    if (!sub || !email || !role) {
      return null
    }

    return { sub, email, role }
  } catch {
    return null
  }
}
