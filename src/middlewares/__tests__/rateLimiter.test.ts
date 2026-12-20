import type { Express } from 'express'

import { StatusCodes } from 'http-status-codes'
import request from 'supertest'

const createApp = async (env: Record<string, string>): Promise<Express> => {
  vi.resetModules()
  for (const [key, value] of Object.entries(env)) {
    vi.stubEnv(key, value)
  }
  const { createApp } = await import('#/utils/appInitialization.ts')
  return createApp()
}

describe('Rate limiter', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('should return a 429 status code once the limit is exceeded', async () => {
    const app = await createApp({ RATE_LIMIT_MAX: '2' })

    await request(app).get('/unknown')
    await request(app).get('/unknown')
    const { status, body, headers } = await request(app).get('/unknown')

    expect(status).toEqual(StatusCodes.TOO_MANY_REQUESTS)
    expect(body).toEqual({ message: 'rate-limit.exceeded' })
    expect(headers).toHaveProperty('retry-after')
  })

  it('should not rate limit the health check', async () => {
    const app = await createApp({ RATE_LIMIT_MAX: '1' })

    const statuses = []
    for (let i = 0; i < 3; i++) {
      const { status } = await request(app).get('/healthz')
      statuses.push(status)
    }

    expect(statuses).toEqual([StatusCodes.OK, StatusCodes.OK, StatusCodes.OK])
  })
})
