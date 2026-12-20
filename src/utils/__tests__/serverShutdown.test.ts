import type { Server } from 'node:http'

import { logger } from '#/logger/logger.ts'
import { createShutdownHandler, registerShutdownHandlers } from '#/utils/serverShutdown.ts'

vi.mock('#/logger/logger.ts', () => ({
  logger: {
    crit: vi.fn(),
    info: vi.fn(),
    error: vi.fn(),
  },
}))

const mockClose = vi.fn()
const mockCloseAllConnections = vi.fn()
const mockServer = {
  close: mockClose,
  closeAllConnections: mockCloseAllConnections,
} as unknown as Server

describe('createShutdownHandler', () => {
  const originalExit = process.exit

  beforeEach(() => {
    vi.clearAllMocks()
    process.exit = vi.fn() as never
  })

  afterEach(() => {
    vi.useRealTimers()
    process.exit = originalExit
  })

  it('should close the server and exit with code 0 on success', async () => {
    mockClose.mockImplementation((callback) => callback())

    await createShutdownHandler(mockServer)('SIGTERM')

    expect(logger.info).toHaveBeenCalledWith('Shutdown initiated (SIGTERM)')
    expect(logger.info).toHaveBeenCalledWith('HTTP server closed')
    expect(process.exit).toHaveBeenCalledWith(0)
  })

  it('should exit with the provided exit code after closing the server', async () => {
    mockClose.mockImplementation((callback) => callback())

    await createShutdownHandler(mockServer)('uncaughtException', 1)

    expect(mockClose).toHaveBeenCalled()
    expect(process.exit).toHaveBeenCalledWith(1)
  })

  it('should log an error and exit with code 1 when closing the server fails', async () => {
    const error = new Error('Shutdown failed')
    mockClose.mockImplementation((callback) => callback(error))

    await createShutdownHandler(mockServer)('SIGTERM')

    expect(logger.error).toHaveBeenCalledWith({ message: 'Error during shutdown', stack: error.stack })
    expect(process.exit).toHaveBeenCalledWith(1)
  })

  it('should ignore further calls while already shutting down', async () => {
    mockClose.mockImplementation((callback) => callback())
    const shutdown = createShutdownHandler(mockServer)

    await Promise.all([shutdown('SIGINT'), shutdown('SIGTERM')])

    expect(mockClose).toHaveBeenCalledTimes(1)
    expect(process.exit).toHaveBeenCalledTimes(1)
  })

  it('should force close connections and exit with code 1 when the timeout is exceeded', async () => {
    vi.useFakeTimers()
    mockClose.mockImplementation(() => undefined)

    void createShutdownHandler(mockServer, { timeoutMs: 1000 })('SIGTERM')
    await vi.advanceTimersByTimeAsync(1000)

    expect(logger.error).toHaveBeenCalledWith('Graceful shutdown timed out after 1000ms, forcing exit')
    expect(mockCloseAllConnections).toHaveBeenCalled()
    expect(process.exit).toHaveBeenCalledWith(1)
  })
})

describe('registerShutdownHandlers', () => {
  const originalExit = process.exit
  const listeners = new Map<string, (...args: Array<unknown>) => unknown>()

  beforeEach(() => {
    vi.clearAllMocks()
    listeners.clear()
    process.exit = vi.fn() as never
    mockClose.mockImplementation((callback) => callback())
    vi.spyOn(process, 'on').mockImplementation((event, listener) => {
      listeners.set(String(event), listener)
      return process
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
    process.exit = originalExit
  })

  it('should register listeners for termination signals and crashes', () => {
    registerShutdownHandlers(mockServer)

    expect([...listeners.keys()]).toEqual(['SIGINT', 'SIGTERM', 'unhandledRejection', 'uncaughtException'])
  })

  it.each(['SIGINT', 'SIGTERM'])('should shut down gracefully on %s', async (signal) => {
    registerShutdownHandlers(mockServer)

    await listeners.get(signal)?.()

    expect(logger.info).toHaveBeenCalledWith(`Shutdown initiated (${signal})`)
    expect(process.exit).toHaveBeenCalledWith(0)
  })

  it.each([
    { reason: new Error('Rejected'), stack: expect.stringContaining('Error: Rejected') },
    { reason: 'plain string reason', stack: 'plain string reason' },
  ])('should log and exit with code 1 on an unhandled rejection ($reason)', async ({ reason, stack }) => {
    registerShutdownHandlers(mockServer)

    await listeners.get('unhandledRejection')?.(reason)

    expect(logger.crit).toHaveBeenCalledWith({ message: 'Unhandled promise rejection', stack })
    expect(process.exit).toHaveBeenCalledWith(1)
  })

  it('should log and exit with code 1 on an uncaught exception', async () => {
    const error = new Error('Boom')
    registerShutdownHandlers(mockServer)

    await listeners.get('uncaughtException')?.(error)

    expect(logger.crit).toHaveBeenCalledWith({ message: 'Uncaught exception: Boom', stack: error.stack })
    expect(process.exit).toHaveBeenCalledWith(1)
  })
})
