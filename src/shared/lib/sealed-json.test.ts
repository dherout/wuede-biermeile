import { describe, expect, it } from 'vitest'
import { openSealed, sealJson, sealedPayloadSchema, WrongPassphraseError } from './sealed-json'

// Low iteration count keeps the tests fast; production uses the default.
const ITER = 1_000

describe('sealed JSON', () => {
  it('round-trips a value with the right passphrase', async () => {
    const names = { 'runner-1': 'Jörg Müller', 'runner-2': 'Ana' }
    const sealed = await sealJson(names, 'correct horse', ITER)
    expect(sealedPayloadSchema.parse(sealed)).toEqual(sealed)
    await expect(openSealed(sealed, 'correct horse')).resolves.toEqual(names)
  })

  it('does not contain the plaintext', async () => {
    const sealed = await sealJson({ a: 'Secret Name' }, 'pw', ITER)
    expect(JSON.stringify(sealed)).not.toContain('Secret')
  })

  it('uses a fresh salt and IV each time', async () => {
    const a = await sealJson({ a: 1 }, 'pw', ITER)
    const b = await sealJson({ a: 1 }, 'pw', ITER)
    expect(a.kdf.salt).not.toBe(b.kdf.salt)
    expect(a.cipher.iv).not.toBe(b.cipher.iv)
  })

  it('rejects a wrong passphrase', async () => {
    const sealed = await sealJson({ a: 1 }, 'right', ITER)
    await expect(openSealed(sealed, 'wrong')).rejects.toBeInstanceOf(WrongPassphraseError)
  })

  it('rejects tampered ciphertext', async () => {
    const sealed = await sealJson({ a: 1 }, 'pw', ITER)
    const tampered = { ...sealed, data: sealed.data.replace(/^./, (c) => (c === 'A' ? 'B' : 'A')) }
    await expect(openSealed(tampered, 'pw')).rejects.toBeInstanceOf(WrongPassphraseError)
  })
})
