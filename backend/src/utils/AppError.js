// A custom error that carries an HTTP status code.
// Throw it anywhere: `throw new AppError('Not found', 404)`
// and the error middleware turns it into a clean JSON response.
export class AppError extends Error {
  constructor(message, statusCode = 500, details) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}
