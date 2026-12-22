/**
 * Passphrase-based encryption for small JSON documents.
 * AES-256-GCM with a key derived via PBKDF2-SHA256.
 *
 * Uses only the Web Crypto API (plus zod), so the same file runs in
 * the browser and in Node scripts (scripts/names.ts). Keep imports relative-free.
 */
import { z } from 'zod'

const ITERATIONS = 600_000

export const sealedPayloadSchema = z.object({
  v: z.literal(1),
  kdf: z.object({ name: z.literal('PBKDF2'), hash: z.literal('SHA-256'), iterations: z.number().int(), salt: z.string() }),
  cipher: z.object({ name: z.literal('AES-GCM'), iv: z.string() }),
  data: z.string(),
})
export type SealedPayload = z.infer<typeof sealedPayloadSchema>

const toB64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes))
const fromB64 = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))

async function deriveKey(passphrase: string, salt: Uint8Array, iterations: number) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, [
    'deriveKey',
  ])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function sealJson(value: unknown, passphrase: string, iterations = ITERATIONS): Promise<SealedPayload> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const key = await deriveKey(passphrase, salt, iterations)
  const plain = new TextEncoder().encode(JSON.stringify(value))
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, plain))
  return {
    v: 1,
    kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations, salt: toB64(salt) },
    cipher: { name: 'AES-GCM', iv: toB64(iv) },
    data: toB64(cipher),
  }
}

export class WrongPassphraseError extends Error {
  constructor() {
    super('Wrong passphrase')
    this.name = 'WrongPassphraseError'
  }
}

export async function openSealed(payload: SealedPayload, passphrase: string): Promise<unknown> {
  const key = await deriveKey(passphrase, fromB64(payload.kdf.salt), payload.kdf.iterations)
  try {
    const plain = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: fromB64(payload.cipher.iv) as BufferSource },
      key,
      fromB64(payload.data) as BufferSource,
    )
    return JSON.parse(new TextDecoder().decode(plain))
  } catch {
    throw new WrongPassphraseError()
  }
}
