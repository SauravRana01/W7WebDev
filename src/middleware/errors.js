class HttpError extends Error {
  constructor(status, message, details) { super(message); this.status = status; this.details = details; }
}

function notFound(req, _res, next) {
  next(new HttpError(404, `Route ${req.method} ${req.originalUrl} was not found`));
}

function errorHandler(err, req, res, _next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;
  if (err.name === 'ValidationError') {
    status = 400;
    message = 'Task validation failed';
    details = Object.values(err.errors).map((item) => ({ field: item.path, message: item.message }));
  } else if (err.name === 'CastError') {
    status = 400; message = 'Invalid task id';
  } else if (err.type === 'entity.parse.failed') {
    status = 400; message = 'Malformed JSON request body';
  } else if (err.code === 11000) {
    status = 409; message = 'A resource with these values already exists';
  }
  if (status >= 500) {
    console.error({ requestId: req.id, method: req.method, path: req.originalUrl, error: err });
    message = 'An unexpected server error occurred';
    details = undefined;
  }
  res.status(status).json({ error: { message, ...(details ? { details } : {}), requestId: req.id } });
}

module.exports = { HttpError, notFound, errorHandler };
