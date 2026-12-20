import type { Express } from 'express'
import type { Server } from 'node:http'

import { envVariables } from '#/environment/index.ts'
import { logger } from '#/logger/logger.ts'
import { createApp, getIPv4Addresses, registerShutdownHandlers } from '#/utils/index.ts'

const startServer = (app: Express): void => {
  const { PORT } = envVariables

  const server: Server = app.listen(PORT, () => {
    for (const ipv4 of getIPv4Addresses()) {
      logger.info(`Server listening at: http://${ipv4}:${PORT}`)
    }
  })

  registerShutdownHandlers(server)
}

const app: Express = createApp()
startServer(app)
