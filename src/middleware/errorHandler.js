const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const errorName = err.name || 'Error';

  const response = {
    error: errorName,
    message: err.message || 'Internal server error',
    status: statusCode
  };

  if (process.env.NODE_ENV !== 'production') {
    response.stack = err.stack;
  }

  console.error(`[${new Date().toISOString()}] ${errorName}: ${err.message}`);

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
