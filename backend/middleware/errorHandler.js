function errorHandler(err, req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Request failed.';
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    status = 400;
    message = 'The supplied data is invalid.';
  } else if (err.code === 11000) {
    status = 409;
    message = 'A record with the same unique value already exists.';
  }
  const isProd = process.env.NODE_ENV === 'production';
  if (status >= 500) console.error(`[Server Error] ${req.method} ${req.originalUrl}:`, err.message);
  res.status(status).json({ success: false, message: status >= 500 && isProd ? 'An internal server error occurred.' : message });
}
module.exports = { errorHandler };
