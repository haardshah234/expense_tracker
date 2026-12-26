const error_handler = (error, request, response, next) => {
  console.error('Request error:', error);

  if (response.headersSent) {
    return next(error);
  }

  const status_code = error.statusCode || error.status || 500;

  response.status(status_code).json({
    success: false,
    message:
      process.env.NODE_ENV === 'production'
        ? 'An internal server error occurred.'
        : error.message || 'An unexpected error occurred.',
  });
};

export default error_handler;
