export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request contains invalid JSON.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large.' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'Assignment validation failed.' });
  }
  if (['MongoServerSelectionError', 'MongooseServerSelectionError', 'MongoNotConnectedError', 'MongoNetworkError', 'MongoNetworkTimeoutError'].includes(error.name)) {
    return res.status(503).json({ message: 'Database unavailable. Please try again.' });
  }
  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message, ...(error.fields && { fields: error.fields }) });
  }
  console.error('Unexpected server error:', error.message);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
}
