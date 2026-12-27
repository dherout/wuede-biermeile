import { z } from 'zod'
import { queryOptions } from '@tanstack/react-query'
import { dataUrls } from '@/shared/config'

/**
 * Public data. Runners only appear by id + a non-identifying alias;
 * real names live encrypted in runners.enc.json.
 */
export const runnerSchema = z.object({
  id: z.string().min(1),
  alias: z.string().min(1),
})

export const beerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  brewery: z.string().default(''),
  style: z.string().default(''),
  abv: z.number().min(0).max(20),
  volumeMl: z.number().int().positive(),
  container: z.enum(['can', 'bottle']),
})

export const resultSchema = z.object({
  runnerId: z.string(),
  beerId: z.string(),
  /** Official finish time in seconds, penalty laps included. */
  timeSeconds: z.number().positive().nullable(),
  /** Optional per-lap times (chug + 400 m). */
  lapSeconds: z.array(z.number().positive()).default([]),
  penaltyLaps: z.number().int().min(0).default(0),
  dnf: z.boolean().default(false),
  note: z.string().default(''),
})

const score = z.number().int().min(1).max(5)

export const ratingSchema = z.object({
  runnerId: z.string(),
  beerId: z.string(),
  /** How fast it goes down. */
  chuggability: score,
  /** 5 = barely any fizz, 1 = carbonation bomb. */
  carbonation: score,
  /** How the stomach feels on the next lap. */
  aftermath: score,
  taste: score,
  comment: z.string().default(''),
})

export const runSchema = z.object({
  id: z.string().min(1),
  date: z.iso.date(),
  location: z.string().default(''),
  notes: z.string().default(''),
  results: z.array(resultSchema).default([]),
  ratings: z.array(ratingSchema).default([]),
})

export const beermileDbSchema = z.object({
  version: z.literal(1),
  runners: z.array(runnerSchema),
  beers: z.array(beerSchema),
  runs: z.array(runSchema),
})

export type Runner = z.infer<typeof runnerSchema>
export type Beer = z.infer<typeof beerSchema>
export type RunResult = z.infer<typeof resultSchema>
export type Rating = z.infer<typeof ratingSchema>
export type Run = z.infer<typeof runSchema>
export type BeermileDb = z.infer<typeof beermileDbSchema>

export async function fetchBeermileDb(): Promise<BeermileDb> {
  const res = await fetch(dataUrls.db, { cache: 'no-cache' })
  if (!res.ok) throw new Error(`Could not load data (${res.status})`)
  return beermileDbSchema.parse(await res.json())
}

export const beermileDbQuery = queryOptions({
  queryKey: ['beermile-db'],
  queryFn: fetchBeermileDb,
})
