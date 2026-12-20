import type { Server } from 'node:http'

import { logger } from '#/logger/logger.ts'

const SHUTDOWN_TIMEOUT_MS = 10_000

type ShutdownOptions = {
  timeoutMs?: number
}

export type ShutdownHandler = (reason: string, exitCode?: number) => Promise<void>

const toStack = (reason: unknown): string | undefined => (reason instanceof Error ? reason.stack : String(reason))

const closeServer = async (server: Server): Promise<void> =>
  new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })

export const createShutdownHandler = (server: Server, { timeoutMs = SHUTDOWN_TIMEOUT_MS }: ShutdownOptions = {}): ShutdownHandler => {
  let isShuttingDown = false

  return async (reason, exitCode = 0) => {
    if (isShuttingDown) {
      return
    }
    isShuttingDown = true
    logger.info(`Shutdown initiated (${reason})`)

    const forceExitTimer = setTimeout(() => {
      logger.error(`Graceful shutdown timed out after ${timeoutMs}ms, forcing exit`)
      server.closeAllConnections()
      process.exit(1)
    }, timeoutMs)
    forceExitTimer.unref()

    try {
      await closeServer(server)
      logger.info('HTTP server closed')
      process.exit(exitCode)
    } catch (error) {
      logger.error({ message: 'Error during shutdown', stack: toStack(error) })
      process.exit(1)
    } finally {
      clearTimeout(forceExitTimer)
    }
  }
}

export const registerShutdownHandlers = (server: Server, options?: ShutdownOptions): void => {
  const shutdown = createShutdownHandler(server, options)

  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => shutdown(signal))
  }

  process.on('unhandledRejection', (reason) => {
    logger.crit({ message: 'Unhandled promise rejection', stack: toStack(reason) })
    return shutdown('unhandledRejection', 1)
  })

  process.on('uncaughtException', (error) => {
    logger.crit({ message: `Uncaught exception: ${error.message}`, stack: error.stack })
    return shutdown('uncaughtException', 1)
  })
}
