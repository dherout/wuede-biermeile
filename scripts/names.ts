/**
 * Encrypt / decrypt the runner names file.
 *
 *   npm run names -- decrypt   public/data/runners.enc.json → data/runners.json (gitignored)
 *   npm run names -- encrypt   data/runners.json → public/data/runners.enc.json
 *
 * The passphrase comes from $BIERMEILE_PASSPHRASE or an interactive prompt.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout, env, argv, exit } from 'node:process'
import { openSealed, sealJson, sealedPayloadSchema } from '../src/shared/lib/sealed-json.ts'

const ENCRYPTED = 'public/data/runners.enc.json'
const PLAIN = 'data/runners.json'

async function passphrase(confirm: boolean): Promise<string> {
  if (env.BIERMEILE_PASSPHRASE) return env.BIERMEILE_PASSPHRASE
  const rl = createInterface({ input: stdin, output: stdout })
  try {
    const first = await rl.question('Passphrase: ')
    if (confirm && (await rl.question('Repeat passphrase: ')) !== first) throw new Error('Passphrases do not match')
    return first
  } finally {
    rl.close()
  }
}

const json = (v: unknown) => JSON.stringify(v, null, 2) + '\n'

async function decrypt() {
  const sealed = sealedPayloadSchema.parse(JSON.parse(await readFile(ENCRYPTED, 'utf8')))
  const names = await openSealed(sealed, await passphrase(false))
  await mkdir('data', { recursive: true })
  await writeFile(PLAIN, json(names))
  console.log(`Decrypted to ${PLAIN}. Edit it, then run: npm run names -- encrypt`)
}

async function encrypt() {
  const names = JSON.parse(await readFile(PLAIN, 'utf8')) as Record<string, string>
  const db = JSON.parse(await readFile('public/data/db.json', 'utf8')) as { runners: { id: string }[] }
  const missing = db.runners.filter((r) => !names[r.id]).map((r) => r.id)
  if (missing.length) console.warn(`Warning: no name for ${missing.join(', ')}`)
  await writeFile(ENCRYPTED, json(await sealJson(names, await passphrase(true))))
  console.log(`Encrypted to ${ENCRYPTED}. You can delete ${PLAIN} now.`)
}

const command = argv[2]
const commands: Record<string, () => Promise<void>> = { decrypt, encrypt }
if (!command || !commands[command]) {
  console.error('Usage: npm run names -- <decrypt|encrypt>')
  exit(1)
}
await commands[command]().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e)
  exit(1)
})
