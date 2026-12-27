import { z } from 'zod'
import { dataUrls } from '@/shared/config'
import { openSealed, sealedPayloadSchema, type SealedPayload } from '@/shared/lib'

export const runnerNamesSchema = z.record(z.string(), z.string())
export type RunnerNames = z.infer<typeof runnerNamesSchema>

export async function fetchSealedRunnerNames(): Promise<SealedPayload> {
  const res = await fetch(dataUrls.names, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`Could not load runner names (${res.status})`)
  return sealedPayloadSchema.parse(await res.json())
}

export async function unlockRunnerNames(passphrase: string): Promise<RunnerNames> {
  const sealed = await fetchSealedRunnerNames()
  return runnerNamesSchema.parse(await openSealed(sealed, passphrase))
}
