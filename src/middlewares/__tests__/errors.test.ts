import type { Express, NextFunction, Request, Response } from 'express'
import type { ApiResponse } from '#/models/responses.ts'

import express from 'express'
import { StatusCodes } from 'http-status-codes'
import request from 'supertest'
import { envVariables } from '#/environment/environmentVariables.ts'
import { ApiError } from '#/errors/apiError.ts'
import { errorsMiddleware, notFoundMiddleware } from '#/middlewares/index.ts'
import { setAppConfigurations, setAppRoutes, setErrorHandlers } from '#/utils/appInitialization.ts'
import { FAKE_JWT_TOKEN } from '#/utils/testUtils/constants.ts'

describe('errorsMiddleware', () => {
  let req: Request
  let res: Response
  let next: NextFunction

  beforeEach(() => {
    req = {} as unknown as Request
    res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response
    next = vi.fn() as NextFunction
  })

  const params = { field: 'username' }
  const logMessage = 'Custom log message'
  const logging = false

  describe('BadGatewayError', () => {
    const message = 'error.bad-request'

    it('should handle a generic BadGatewayError', () => {
      const err = ApiError.badGatewayError({ message })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_GATEWAY)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle BadGatewayError with custom params', () => {
      const err = ApiError.badGatewayError({ message, params })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_GATEWAY)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle BadGatewayError with custom logMessage', () => {
      const logMessage = 'Custom log message'
      const err = ApiError.badGatewayError({ message, logMessage })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_GATEWAY)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle BadGatewayError with logging disabled', () => {
      const err = ApiError.badGatewayError({ message, logging })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_GATEWAY)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle BadGatewayError with params, logMessage and logging disabled', () => {
      const err = ApiError.badGatewayError({ message, params, logMessage, logging })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_GATEWAY)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })
  })

  describe('BadRequestError', () => {
    const message = 'error.bad-request'

    it('should handle a generic BadRequestError', () => {
      const err = ApiError.badRequestError({ message })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle BadRequestError with custom params', () => {
      const err = ApiError.badRequestError({ message, params })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle BadRequestError with custom logMessage', () => {
      const logMessage = 'Custom log message'
      const err = ApiError.badRequestError({ message, logMessage })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle BadRequestError with logging disabled', () => {
      const err = ApiError.badRequestError({ message, logging })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle BadRequestError with params, logMessage and logging disabled', () => {
      const err = ApiError.badRequestError({ message, params, logMessage, logging })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })
  })

  describe('ConflictError', () => {
    const message = 'error.conflict'

    it('should handle a generic ConflictError', () => {
      const err = ApiError.conflictError({ message })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.CONFLICT)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle ConflictError with custom params', () => {
      const err = ApiError.conflictError({ message, params })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.CONFLICT)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle ConflictError with custom logMessage', () => {
      const err = ApiError.conflictError({ message, logMessage })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.CONFLICT)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle ConflictError with logging disabled', () => {
      const err = ApiError.conflictError({ message, logging })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.CONFLICT)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle ConflictError with params, logMessage and logging disabled', () => {
      const err = ApiError.conflictError({ message, params, logMessage, logging })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.CONFLICT)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })
  })

  describe('ForbiddenError', () => {
    const message = 'error.forbidden'

    it('should handle a generic ForbiddenError', () => {
      const err = ApiError.forbiddenError({ message })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle ForbiddenError with custom params', () => {
      const err = ApiError.forbiddenError({ message, params })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle ForbiddenError with custom logMessage', () => {
      const err = ApiError.forbiddenError({ message, logMessage })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle ForbiddenError with logging disabled', () => {
      const err = ApiError.forbiddenError({ message, logging })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle ForbiddenError with params, logMessage and logging disabled', () => {
      const err = ApiError.forbiddenError({ message, params, logMessage, logging })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })
  })

  describe('InternalServerError', () => {
    const message = 'error.internal-server'

    it('should handle a generic InternalServerError', () => {
      const err = ApiError.internalServerError({ message })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.INTERNAL_SERVER_ERROR)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle InternalServerError with custom params', () => {
      const err = ApiError.internalServerError({ message, params })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.INTERNAL_SERVER_ERROR)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle InternalServerError with custom logMessage', () => {
      const err = ApiError.internalServerError({ message, logMessage })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.INTERNAL_SERVER_ERROR)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle InternalServerError with logging disabled', () => {
      const err = ApiError.internalServerError({ message, logging })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.INTERNAL_SERVER_ERROR)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle InternalServerError with params, logMessage and logging disabled', () => {
      const err = ApiError.internalServerError({ message, params, logMessage, logging })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.INTERNAL_SERVER_ERROR)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })
  })

  describe('NotFoundError', () => {
    const message = 'error.not-found'

    it('should handle a generic NotFoundError', () => {
      const err = ApiError.notFoundError({ message })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle NotFoundError with custom params', () => {
      const err = ApiError.notFoundError({ message, params })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle NotFoundError with custom logMessage', () => {
      const err = ApiError.notFoundError({ message, logMessage })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle NotFoundError with logging disabled', () => {
      const err = ApiError.notFoundError({ message, logging })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle NotFoundError with params, logMessage and logging disabled', () => {
      const err = ApiError.notFoundError({ message, params, logMessage, logging })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })
  })

  describe('UnauthorizedError', () => {
    const message = 'error.unauthorized'

    it('should handle a generic UnauthorizedError', () => {
      const err = ApiError.unauthorizedError({ message })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.UNAUTHORIZED)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle UnauthorizedError with custom params', () => {
      const err = ApiError.unauthorizedError({ message, params })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.UNAUTHORIZED)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle UnauthorizedError with custom logMessage', () => {
      const err = ApiError.unauthorizedError({ message, logMessage })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.UNAUTHORIZED)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle UnauthorizedError with logging disabled', () => {
      const err = ApiError.unauthorizedError({ message, logging })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.UNAUTHORIZED)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle UnauthorizedError with params, logMessage and logging disabled', () => {
      const err = ApiError.unauthorizedError({ message, params, logMessage, logging })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.UNAUTHORIZED)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })
  })

  describe('UnprocessableEntityError', () => {
    const message = 'error.unprocessable-entity'

    it('should handle a generic UnprocessableEntityError', () => {
      const err = ApiError.unprocessableEntityError({ message })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.UNPROCESSABLE_ENTITY)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle UnprocessableEntityError with custom params', () => {
      const err = ApiError.unprocessableEntityError({ message, params })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.UNPROCESSABLE_ENTITY)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle UnprocessableEntityError with custom logMessage', () => {
      const err = ApiError.unprocessableEntityError({ message, logMessage })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.UNPROCESSABLE_ENTITY)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle UnprocessableEntityError with logging disabled', () => {
      const err = ApiError.unprocessableEntityError({ message, logging })
      const response: ApiResponse = {
        message,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.UNPROCESSABLE_ENTITY)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })

    it('should handle UnprocessableEntityError with params, logMessage and logging disabled', () => {
      const err = ApiError.unprocessableEntityError({ message, params, logMessage, logging })
      const response: ApiResponse = {
        message,
        params,
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.UNPROCESSABLE_ENTITY)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })
  })

  describe('ClientHttpError', () => {
    const createHttpError = (status: number, type?: string): Error => Object.assign(new Error('http error'), { status, type })

    it('should respond with the error status and type', () => {
      errorsMiddleware(createHttpError(StatusCodes.REQUEST_TOO_LONG, 'entity.too.large'), req, res, next)

      expect(res.status).toHaveBeenCalledWith(StatusCodes.REQUEST_TOO_LONG)
      expect(res.json).toHaveBeenCalledWith({ message: 'request-error', params: { type: 'entity.too.large' } })
    })

    it('should omit params when the error has no type', () => {
      errorsMiddleware(createHttpError(StatusCodes.BAD_REQUEST), req, res, next)

      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
      expect(res.json).toHaveBeenCalledWith({ message: 'request-error' })
    })

    it('should treat errors with a 5xx status as unexpected errors', () => {
      errorsMiddleware(createHttpError(StatusCodes.SERVICE_UNAVAILABLE), req, res, next)

      expect(res.status).toHaveBeenCalledWith(StatusCodes.INTERNAL_SERVER_ERROR)
      expect(res.json).toHaveBeenCalledWith({ message: 'unexpected-error' })
    })
  })

  describe('UnhandledError', () => {
    it('should handle unhandled errors', () => {
      const err = new Error('Unhandled error')
      const response: ApiResponse = {
        message: 'unexpected-error',
      }

      errorsMiddleware(err, req, res, next)
      expect(res.status).toHaveBeenCalledWith(StatusCodes.INTERNAL_SERVER_ERROR)
      expect(res.json).toHaveBeenCalledWith(response)
      expect(next).not.toHaveBeenCalled()
    })
  })
})

describe('notFoundMiddleware', () => {
  it('should forward a NotFoundError with the method and path', () => {
    const next = vi.fn()

    const req = { method: 'GET', path: '/unknown' } as unknown as Request
    const res = {} as unknown as Response

    notFoundMiddleware(req, res, next)

    const [error] = next.mock.calls[0] ?? []
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      statusCode: StatusCodes.NOT_FOUND,
      message: 'route.not-found',
      params: { method: 'GET', path: '/unknown' },
    })
  })
})

describe('Error handlers', () => {
  const app: Express = express()
  setAppConfigurations(app)
  setAppRoutes(app)
  app.post('/echo', (req: Request, res: Response) => {
    res.status(StatusCodes.OK).json(req.body)
  })
  setErrorHandlers(app)

  afterEach(() => {
    envVariables.AUTH_DISABLED = false
  })

  it('should return a 400 status code for a malformed JSON body', async () => {
    const { status, body } = await request(app).post('/echo').set('Content-Type', 'application/json').send('{"invalid":')

    expect(status).toEqual(StatusCodes.BAD_REQUEST)
    expect(body).toEqual({ message: 'request-error', params: { type: 'entity.parse.failed' } })
  })

  it('should return a JSON 404 for unknown routes when authenticated', async () => {
    envVariables.AUTH_DISABLED = true

    const { status, body } = await request(app).get('/unknown').set('Authorization', `Bearer ${FAKE_JWT_TOKEN}`)

    expect(status).toEqual(StatusCodes.NOT_FOUND)
    expect(body).toEqual({ message: 'route.not-found', params: { method: 'GET', path: '/unknown' } })
  })

  it('should return a 401 for unknown routes when not authenticated', async () => {
    const { status, body } = await request(app).get('/unknown')

    expect(status).toEqual(StatusCodes.UNAUTHORIZED)
    expect(body).toEqual({ message: 'token.authorization.missing' })
  })
})
