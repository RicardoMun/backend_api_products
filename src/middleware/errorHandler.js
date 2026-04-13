export const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred';

  // Prisma errors
  if (err.code === 'P2002') {
    statusCode = 409;
    message = 'A record with this information already exists.';
  } else if (err.code === 'P2025') {
    statusCode = 404;
    message = 'The requested resource was not found.';
  } else if (err.code?.startsWith('P')) {
    statusCode = 400;
    message = 'Database operation failed. Please check your input.';
  }

  // Validation errors
  if (err.name === 'ValidationError' || Array.isArray(err.errors)) {
    statusCode = 400;
    message = err.errors || 'Validation failed. Please check your input.';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token.';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Authentication token has expired.';
  }

  const response = {
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  };

  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    statusCode,
  });

  res.status(statusCode).json(response);
};

export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found.`,
  });
};

