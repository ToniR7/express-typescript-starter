import type { NextFunction, Request, Response } from 'express'
import type { JWTPayload } from 'jose'

import { createRemoteJWKSet, decodeJwt, errors, jwtVerify } from 'jose'
import { envVariables } from '#/environment/index.ts'
import { ApiError } from '#/errors/apiError.ts'
import { obtainRoleAndDivision } from '#/utils/authentication.ts'

type JwtPayloadExtended = JWTPayload &
  Partial<{
    company: string
    groupId: Array<string>
    roles: Array<string>
    name: string
    nonce: string
    oid: string
    upn: string
    preferred_username: string
    rh: string
    tid: string
    uti: string
    ver: string
  }>

const { TENANT_ID } = envVariables
const JWKS_INFRASTRUCTURE_ERROR_CODES = new Set([errors.JOSEError.code, errors.JWKSInvalid.code, errors.JWKSTimeout.code])
const jwks = createRemoteJWKSet(new URL(`https://login.microsoftonline.com/${TENANT_ID}/discovery/v2.0/keys`))

const extractBearerToken = (authorization?: string): string | undefined => {
  const [scheme, token, ...rest] = authorization?.trim().split(/\s+/) ?? []
  if (scheme?.toLowerCase() !== 'bearer' || !token || rest.length > 0) {
    return undefined
  }
  return token
}

const verifyToken = async (token: string): Promise<JwtPayloadExtended> => {
  const { AUTH_DISABLED, CLIENT_ENTERPRISE_APPLICATION_ID, SERVER_ENTERPRISE_APPLICATION_ID } = envVariables

  if (AUTH_DISABLED) {
    return decodeJwt<JwtPayloadExtended>(token)
  }

  const { payload } = await jwtVerify<JwtPayloadExtended>(token, jwks, {
    algorithms: ['RS256'],
    audience: [CLIENT_ENTERPRISE_APPLICATION_ID, SERVER_ENTERPRISE_APPLICATION_ID],
    issuer: `https://login.microsoftonline.com/${TENANT_ID}/v2.0`,
  })
  return payload
}

const isInvalidTokenError = (error: unknown): error is errors.JOSEError => error instanceof errors.JOSEError && !JWKS_INFRASTRUCTURE_ERROR_CODES.has(error.code)

export const authenticationMiddleware = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  const token = extractBearerToken(req.headers.authorization)

  if (!token) {
    throw ApiError.unauthorizedError({
      message: 'token.authorization.missing',
      logMessage: 'Unauthorized - Bearer token not provided',
    })
  }

  let payload: JwtPayloadExtended
  try {
    payload = await verifyToken(token)
  } catch (error) {
    if (isInvalidTokenError(error)) {
      throw ApiError.unauthorizedError({
        message: 'token.authorization.invalid',
        logMessage: `Unauthorized - Invalid token. Error: ${error.message}`,
      })
    }
    throw error
  }

  const { upn, preferred_username, company, roles } = payload
  const { role, division } = obtainRoleAndDivision(roles)

  req.jwt = {
    user: upn ?? preferred_username ?? 'backend',
    company: company ?? 'unknown',
    division: division[0] ?? 'unknown',
    role,
  }

  next()
}
