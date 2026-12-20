import type { NextFunction, Request, Response } from 'express'
import type { ApiResponse } from '#/models/responses.ts'

import { StatusCodes } from 'http-status-codes'
import { ApiError } from '#/errors/apiError.ts'
import { logger } from '#/logger/logger.ts'

type ClientHttpError = Error & {
  status: number
  type?: string
}

const isClientHttpError = (err: Error): err is ClientHttpError =>
  'status' in err && typeof err.status === 'number' && err.status >= StatusCodes.BAD_REQUEST && err.status < StatusCodes.INTERNAL_SERVER_ERROR

export const notFoundMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  next(
    ApiError.notFoundError({
      message: 'route.not-found',
      params: { method: req.method, path: req.path },
      logging: false,
    }),
  )
}

export const errorsMiddleware = (err: Error, _req: Request, res: Response, _next: NextFunction): void => {
  if (err instanceof ApiError) {
    const { message, statusCode, params, logMessage, logging } = err
    if (logging) {
      logger.error({ message: logMessage })
    }
    const response: ApiResponse = {
      message,
      params,
    }
    res.status(statusCode).json(response)
    return
  }

  if (isClientHttpError(err)) {
    const { status, type, message } = err
    logger.warn({ message, type })
    const response: ApiResponse = {
      message: 'request-error',
      ...(type && { params: { type } }),
    }
    res.status(status).json(response)
    return
  }

  logger.error({ message: err.message, stack: err.stack })
  const response: ApiResponse = {
    message: 'unexpected-error',
  }
  res.status(StatusCodes.INTERNAL_SERVER_ERROR).json(response)
}
