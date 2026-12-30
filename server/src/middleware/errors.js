import { Prisma } from '../db.js'

// Throw this from a route to answer with a chosen status
export class HttpError extends Error {
  constructor(status, code, message, details = []) {
    super(message)
    this.status = status
    this.code = code
    this.details = details
  }
}

export function notFound(req, res) {
  throw new HttpError(404, 'NOT_FOUND', 'Route not found')
}

function toHttpError(error) {
  if (error instanceof HttpError) return error

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') return new HttpError(409, 'CONFLICT', 'This record already exists')
    if (error.code === 'P2025') return new HttpError(404, 'NOT_FOUND', 'Record not found')
  }

  // Sent by express.json() when the body is not valid JSON
  if (error.type === 'entity.parse.failed') {
    return new HttpError(400, 'INVALID_JSON', 'Request body is not valid JSON')
  }

  console.error(error)
  return new HttpError(500, 'INTERNAL_ERROR', 'Internal server error')
}

// Express recognises an error handler by its four parameters
export function errorHandler(error, req, res, next) {
  const { status, code, message, details } = toHttpError(error)
  res.status(status).json({ error: { code, message, details } })
}
