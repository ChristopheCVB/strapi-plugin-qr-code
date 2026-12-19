import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    name: 'playground-smoke',
    environment: 'node',
    // Strapi removes process listeners on shutdown, including fork workers' IPC handlers.
    pool: 'threads',
    include: ['tests/smoke.test.ts'],
    testTimeout: 120_000,
  },
})
