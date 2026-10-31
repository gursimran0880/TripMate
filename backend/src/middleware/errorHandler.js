// 404 for unknown routes
export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express 5 forwards errors from async handlers here automatically,
// so controllers can simply `throw` without try/catch.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  if (status >= 500) console.error('💥', err);
  res.status(status).json({
    error: status >= 500 && process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message,
    ...(err.details && { details: err.details }),
  });
}
