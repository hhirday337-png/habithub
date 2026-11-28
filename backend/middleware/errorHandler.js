const ApiError = require('../utils/ApiError');

// Koi route match na ho to 404
const notFound = (req, res, next) => {
  next(new ApiError(404, `Route nahi mila: ${req.method} ${req.originalUrl}`));
};

// Centralised error handler - saare errors yahin se proper status code ke saath jaate hain
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.statusCode || 500;
  let message = err.message || 'Server error';
  let details;

  if (err.name === 'ValidationError') {
    status = 400;
    details = Object.values(err.errors).map((e) => e.message);
    message = details.join(', ');
  } else if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    status = 409;
    const fields = Object.keys(err.keyPattern || {});
    message = fields.includes('habit')
      ? 'Is habit ka is din ka check-in pehle se ho chuka hai'
      : `${fields.join(', ') || 'Value'} pehle se exist karta hai`;
  } else if (err.name === 'TokenExpiredError') {
    status = 401;
    message = 'Token expire ho gaya, dobara login/refresh karein';
  } else if (err.name === 'JsonWebTokenError') {
    status = 401;
    message = 'Invalid token';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body valid JSON nahi hai';
  }

  if (status >= 500) console.error(err);

  res.status(status).json({
    success: false,
    message: status >= 500 && process.env.NODE_ENV === 'production' ? 'Server error' : message,
    ...(details && { errors: details }),
    ...(process.env.NODE_ENV !== 'production' && status >= 500 && { stack: err.stack }),
  });
};

module.exports = { notFound, errorHandler };
