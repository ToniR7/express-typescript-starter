import { Router } from 'express'
import { healthzRouter } from '#/routes/healthz.ts'

export const publicRouter: Router = Router()
publicRouter.use('/healthz', healthzRouter)

export const protectedRouter: Router = Router()
