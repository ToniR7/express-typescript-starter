import type { Request } from 'express'
import type { Options, RateLimitRequestHandler } from 'express-rate-limit'

import { rateLimit } from 'express-rate-limit'
import { envVariables } from '#/environment/index.ts'

const { RATE_LIMIT_WINDOW_MS, RATE_LIMIT_MAX } = envVariables

const options: Partial<Options> = {
  windowMs: RATE_LIMIT_WINDOW_MS,
  limit: RATE_LIMIT_MAX,
  message: { message: 'rate-limit.exceeded' },
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: (req: Request) => req.originalUrl.startsWith('/healthz'),
}

export const rateLimiter: RateLimitRequestHandler = rateLimit(options)
