import type { Core } from '@strapi/strapi'
import { randomBytes } from 'node:crypto'
import { mkdtemp, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { expect, it, vi } from 'vitest'

it('serves the built admin and computes QR code values for draft and published Pages', async () => {
  const appDir = path.resolve(__dirname, '..')
  const directory = await mkdtemp(path.join(tmpdir(), 'qr-code-playground-'))
  const secret = () => randomBytes(32).toString('hex')
  const environment = {
    NODE_ENV: 'production',
    STRAPI_TELEMETRY_DISABLED: 'true',
    DATABASE_FILENAME: path.join(directory, 'smoke.db'),
    HOST: '127.0.0.1',
    PORT: '0',
    APP_KEYS: `${secret()},${secret()}`,
    API_TOKEN_SALT: secret(),
    ADMIN_JWT_SECRET: secret(),
    TRANSFER_TOKEN_SALT: secret(),
    ENCRYPTION_KEY: secret(),
  }
  for (const [key, value] of Object.entries(environment)) vi.stubEnv(key, value)

  let app: Core.Strapi | undefined
  try {
    // Load the app through the same CommonJS entrypoint as Strapi's CLI.
    const require = createRequire(path.join(appDir, 'package.json'))
    const { createStrapi }: typeof import('@strapi/strapi') = require('@strapi/strapi')
    const strapi = createStrapi({ appDir, distDir: path.join(appDir, 'dist') })
    app = strapi
    await strapi.load()

    const uid = 'api::page.page'
    const pages = strapi.documents(uid)
    expect(await pages.count({})).toBe(0)
    expect(await strapi.db.query('admin::user').count()).toBe(0)
    const { documentId } = await pages.create({ data: { title: 'Playground Page' }, status: 'published' })

    await new Promise<void>((resolve, reject) => {
      strapi.server.httpServer.once('error', reject)
      strapi.server.listen(0, '127.0.0.1', resolve)
    })
    const address = strapi.server.httpServer.address()
    if (!address || typeof address === 'string') throw new Error('Expected a TCP listener')
    const request = (pathname: string, init?: RequestInit) =>
      fetch(`http://127.0.0.1:${address.port}${pathname}`, { signal: AbortSignal.timeout(10_000), ...init })

    expect((await request('/_health')).status).toBe(204)
    const admin = await request('/admin')
    expect(admin.status).toBe(200)
    expect(await admin.text()).toContain('id="strapi"')
    expect((await request('/favicon.ico')).status).toBe(200)

    const registration = await request('/admin/register-admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        firstname: 'Playground',
        lastname: 'Admin',
        email: 'admin@example.com',
        password: `SmokeTest1-${secret().slice(0, 32)}`,
      }),
    })
    expect(registration.status).toBe(200)
    const { data: { token } } = await registration.json() as { data: { token: string } }

    for (const status of ['draft', 'published']) {
      const query = new URLSearchParams({ uid, documentId, status })
      const value = await request(`/qr-code/value?${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      expect(value.status).toBe(200)
      expect(await value.json()).toEqual({
        computedValue: `https://example.com/pages/${documentId}?status=${status}`,
        features: { link: true, svg: true, png: true, eps: true },
      })
    }
  } finally {
    try {
      await app?.destroy()
    } finally {
      vi.unstubAllEnvs()
      await rm(directory, { recursive: true, force: true })
    }
  }
})
