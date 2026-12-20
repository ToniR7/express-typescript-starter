import type { Express } from 'express'

import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { apiRequestLogger, apiResponseLogger } from '#/logger/utils.ts'
import { authenticationMiddleware, bodyParserMiddleware, errorsMiddleware, notFoundMiddleware, rateLimiter } from '#/middlewares/index.ts'
import { protectedRouter, publicRouter } from '#/routes/index.ts'

export const setAppConfigurations = (app: Express): void => {
  app.use(helmet())
  app.use(cors())
  app.use(express.json({ limit: '10mb' }))
  app.use(express.urlencoded({ extended: true, limit: '10mb' }))
  app.use(rateLimiter)
  app.use(apiRequestLogger)
  app.use(apiResponseLogger)
}

export const setAppRoutes = (app: Express): void => {
  app.use(bodyParserMiddleware)
  app.use(publicRouter)
  app.use(authenticationMiddleware, protectedRouter)
}

export const setErrorHandlers = (app: Express): void => {
  app.use(notFoundMiddleware)
  app.use(errorsMiddleware)
}

export const createApp = (): Express => {
  const app = express()

  setAppConfigurations(app)
  setAppRoutes(app)
  setErrorHandlers(app)

  return app
}
