/**
 * Standard application error carrying an HTTP status code.
 * Thrown from controllers/services and caught by the central errorHandler.
 */
export class ApiError extends Error {
  constructor(statusCode, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}
