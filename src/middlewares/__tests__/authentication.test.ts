import type { Express, Request, Response } from 'express'
import type * as Jose from 'jose'
import type { CryptoKey, JWTVerifyGetKey } from 'jose'
import type { ApiResponse } from '#/models/responses.ts'

import express from 'express'
import { StatusCodes } from 'http-status-codes'
import { SignJWT, createLocalJWKSet, errors, exportJWK, generateKeyPair } from 'jose'
import request from 'supertest'
import { envVariables } from '#/environment/environmentVariables.ts'
import { setAppConfigurations, setAppRoutes, setErrorHandlers } from '#/utils/appInitialization.ts'
import { FAKE_JWT_TOKEN } from '#/utils/testUtils/constants.ts'

const jwksResolver = vi.hoisted(() => ({
  current: (async () => {
    throw new Error('JWKS resolver not initialised')
  }) as JWTVerifyGetKey,
}))

vi.mock('jose', async (importOriginal) => ({
  ...(await importOriginal<typeof Jose>()),
  createRemoteJWKSet: (): JWTVerifyGetKey => async (protectedHeader, token) => jwksResolver.current(protectedHeader, token),
}))

const KEY_ID = 'test-key'

describe('Authentication middleware', () => {
  const app: Express = express()
  setAppConfigurations(app)
  setAppRoutes(app)

  app.get('/authenticated-api', (req: Request, res: Response) => {
    res.status(StatusCodes.OK).send({ message: 'API is authenticated', jwt: req.jwt })
  })
  setErrorHandlers(app)

  let signingKey: CryptoKey
  let localKeySet: JWTVerifyGetKey

  type SignTokenOptions = { audience?: string; key?: CryptoKey }

  const signToken = async ({ audience = envVariables.CLIENT_ENTERPRISE_APPLICATION_ID, key = signingKey }: SignTokenOptions = {}): Promise<string> =>
    new SignJWT({ upn: 'john.doe@example.com', company: 'ACME', roles: ['admin', 'division1'] })
      .setProtectedHeader({ alg: 'RS256', kid: KEY_ID })
      .setIssuer(`https://login.microsoftonline.com/${envVariables.TENANT_ID}/v2.0`)
      .setAudience(audience)
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(key)

  const invalidTokenResponse: ApiResponse = {
    message: 'token.authorization.invalid',
  }

  beforeAll(async () => {
    const { privateKey, publicKey } = await generateKeyPair('RS256', { extractable: true })
    signingKey = privateKey
    localKeySet = createLocalJWKSet({ keys: [{ ...(await exportJWK(publicKey)), kid: KEY_ID, alg: 'RS256' }] })
  })

  beforeEach(() => {
    jwksResolver.current = localKeySet
  })

  afterEach(() => {
    envVariables.AUTH_DISABLED = false
  })

  it('should return a 401 status code (token not provided)', async () => {
    const { status, body } = await request(app).get('/authenticated-api').send({})
    const errorMessage: ApiResponse = {
      message: 'token.authorization.missing',
    }

    expect(status).toEqual(StatusCodes.UNAUTHORIZED)
    expect(body).toEqual(errorMessage)
  })

  it('should return a 401 status code (non-Bearer authorization scheme)', async () => {
    const { status, body } = await request(app)
      .get('/authenticated-api')
      .set('Authorization', `Basic ${await signToken()}`)

    expect(status).toEqual(StatusCodes.UNAUTHORIZED)
    expect(body).toEqual({ message: 'token.authorization.missing' })
  })

  it('should return a 401 status code (invalid token)', async () => {
    const { status, body } = await request(app).get('/authenticated-api').set('Authorization', `Bearer ${FAKE_JWT_TOKEN}`).send({})

    expect(status).toEqual(StatusCodes.UNAUTHORIZED)
    expect(body).toEqual(invalidTokenResponse)
  })

  it('should return a 401 status code (malformed token)', async () => {
    const { status, body } = await request(app).get('/authenticated-api').set('Authorization', 'Bearer not-a-jwt')

    expect(status).toEqual(StatusCodes.UNAUTHORIZED)
    expect(body).toEqual(invalidTokenResponse)
  })

  it('should return a 401 status code (token signed with an unknown key)', async () => {
    const { privateKey: unknownKey } = await generateKeyPair('RS256')
    const token = await signToken({ key: unknownKey })

    const { status, body } = await request(app).get('/authenticated-api').set('Authorization', `Bearer ${token}`)

    expect(status).toEqual(StatusCodes.UNAUTHORIZED)
    expect(body).toEqual(invalidTokenResponse)
  })

  it('should return a 401 status code (wrong audience)', async () => {
    const token = await signToken({ audience: 'another-application' })

    const { status, body } = await request(app).get('/authenticated-api').set('Authorization', `Bearer ${token}`)

    expect(status).toEqual(StatusCodes.UNAUTHORIZED)
    expect(body).toEqual(invalidTokenResponse)
  })

  it('should return a 500 status code when the signing keys cannot be fetched', async () => {
    jwksResolver.current = async (): Promise<never> => {
      throw new errors.JOSEError('Expected 200 OK from the JSON Web Key Set HTTP response')
    }

    const { status, body } = await request(app)
      .get('/authenticated-api')
      .set('Authorization', `Bearer ${await signToken()}`)

    expect(status).toEqual(StatusCodes.INTERNAL_SERVER_ERROR)
    expect(body).toEqual({ message: 'unexpected-error' })
  })

  it('should return a 200 status code and populate req.jwt from the verified token', async () => {
    const { status, body } = await request(app)
      .get('/authenticated-api')
      .set('Authorization', `Bearer ${await signToken()}`)

    expect(status).toEqual(StatusCodes.OK)
    expect(body.jwt).toEqual({
      user: 'john.doe@example.com',
      company: 'ACME',
      division: 'division1',
      role: 'admin',
    })
  })

  it('should skip signature verification when AUTH_DISABLED is enabled', async () => {
    envVariables.AUTH_DISABLED = true

    const { status } = await request(app).get('/authenticated-api').set('Authorization', `Bearer ${FAKE_JWT_TOKEN}`).send({})

    expect(status).toEqual(StatusCodes.OK)
  })
})
