/**
 * Unified scrypt password hashing and constant-time verification helpers.
 * Shared across Nitro server routes and the standalone seed script.
 */
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

const SCRYPT_KEY_LENGTH = 64
const SALT_BYTES = 16

/**
 * Hashes a plaintext password using a random 16-byte salt and scrypt.
 * Formats output as `scrypt:<saltHex>:<derivedHex>` for self-contained storage.
 */
export function hashScryptPassword(password: string): string {
  const salt = randomBytes(SALT_BYTES).toString('hex')
  const derived = scryptSync(password, salt, SCRYPT_KEY_LENGTH).toString('hex')
  return `scrypt:${salt}:${derived}`
}

/**
 * Verifies a plaintext password against a stored `scrypt:<salt>:<hex>` hash.
 * Uses constant-time comparison and checks equal byte lengths to avoid timing leaks.
 */
export function verifyScryptPassword(storedHash: string, candidatePassword: string): boolean {
  const parts = storedHash.split(':')
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false
  }

  const salt = parts[1]
  const expectedHex = parts[2]
  if (!salt || !expectedHex) {
    return false
  }

  const expectedBuffer = Buffer.from(expectedHex, 'hex')
  if (expectedBuffer.length !== SCRYPT_KEY_LENGTH) {
    return false
  }

  const candidateBuffer = scryptSync(candidatePassword, salt, SCRYPT_KEY_LENGTH)
  if (candidateBuffer.length !== expectedBuffer.length) {
    return false
  }

  return timingSafeEqual(candidateBuffer, expectedBuffer)
}
