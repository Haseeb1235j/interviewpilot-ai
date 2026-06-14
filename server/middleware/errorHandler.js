import logger from '../utils/logger.js';

export function errorHandler(err, req, res, next) {
  logger.error(`${err.message} - Path: ${req.path}`, err.stack);
  
  const statusCode = err.status || 500;
  res.status(statusCode).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: statusCode
    }
  });
}
