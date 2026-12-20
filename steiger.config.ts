import { defineConfig } from 'steiger'
import fsd from '@feature-sliced/steiger-plugin'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // TanStack Router's generated tree and file routes are framework wiring, not FSD slices
    ignores: ['./src/app/routeTree.gen.ts'],
  },
])
