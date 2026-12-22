/** Where the admin interface commits data to. */
export const dataRepo = {
  owner: 'dherout',
  repo: 'wuede-biermeile',
  branch: 'main',
  dbPath: 'public/data/db.json',
  namesPath: 'public/data/runners.enc.json',
} as const

/** Public URLs the app fetches data from (served by GitHub Pages). */
export const dataUrls = {
  db: `${import.meta.env.BASE_URL}data/db.json`,
  names: `${import.meta.env.BASE_URL}data/runners.enc.json`,
} as const
