import type { BeermileDb, Rating, RunResult } from '@/shared/api'

/** Test helpers: small valid records with overridable fields. */
export const aResult = (p: Partial<RunResult> = {}): RunResult => ({
  runnerId: 'r1',
  beerId: 'b1',
  timeSeconds: 500,
  lapSeconds: [],
  penaltyLaps: 0,
  dnf: false,
  note: '',
  ...p,
})

export const aRating = (p: Partial<Rating> = {}): Rating => ({
  runnerId: 'r1',
  beerId: 'b1',
  chuggability: 3,
  carbonation: 3,
  aftermath: 3,
  taste: 3,
  comment: '',
  ...p,
})

export const aDb = (p: Partial<BeermileDb> = {}): BeermileDb => ({
  version: 1,
  runners: [
    { id: 'r1', alias: 'Runner 1' },
    { id: 'r2', alias: 'Runner 2' },
  ],
  beers: [
    { id: 'b1', name: 'Beer One', brewery: '', style: '', abv: 5, volumeMl: 500, container: 'can' },
    { id: 'b2', name: 'Beer Two', brewery: '', style: '', abv: 5.2, volumeMl: 330, container: 'bottle' },
  ],
  runs: [],
  ...p,
})
