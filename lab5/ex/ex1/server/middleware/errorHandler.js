export default function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ error: { code: 'INVALID_REQUEST', message: 'The request could not be applied.' } })
  }
  console.error('API request failed:', error.message)
  return res.status(500).json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected server error occurred.' } })
}
