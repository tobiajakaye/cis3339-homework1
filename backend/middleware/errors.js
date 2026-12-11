const { isConnected } = require('../config/db');

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function requireDatabase(_req, res, next) {
  if (!isConnected()) {
    return res.status(503).json({
      error: 'The database is unavailable. Make sure MongoDB is running, then try again.',
    });
  }
  next();
}

function duplicateMessage(err) {
  const keys = Object.keys(err.keyPattern || err.keyValue || {});
  const value = err.keyValue || {};
  if (keys.includes('studentId')) return `A student with ID "${value.studentId}" already exists.`;
  if (keys.includes('courseId')) return `A course with ID "${value.courseId}" already exists.`;
  if (keys.includes('student') && keys.includes('course')) return 'This student is already enrolled in this course.';
  return 'This record already exists.';
}

function notFound(req, res) {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err.name === 'ValidationError') {
    const fields = Object.fromEntries(Object.entries(err.errors).map(([k, e]) => [k, e.message]));
    return res.status(400).json({ error: Object.values(fields).join(' '), fields });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: duplicateMessage(err) });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ error: `Invalid value for ${err.path}.` });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must be valid JSON.' });
  }
  if (err.name === 'MongoServerSelectionError' || err.name === 'MongoNetworkError') {
    return res.status(503).json({ error: 'The database is unavailable. Please try again shortly.' });
  }
  console.error(err);
  res.status(500).json({ error: 'Internal server error.' });
}

module.exports = { HttpError, requireDatabase, notFound, errorHandler };
