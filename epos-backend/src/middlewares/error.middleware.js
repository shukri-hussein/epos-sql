import { API_MESSAGES, HTTP_STATUS } from '../config/constants.js';
import env from '../config/env.js';
import sendErrorResponse from '../utils/errorResponse.js';

const errorMiddleware = (error, _request, response, _next) => {
  const statusCode = error.statusCode || HTTP_STATUS.INTERNAL_SERVER_ERROR;
  const isOperational = Boolean(error.isOperational);
  const shouldHideErrorDetails =
    env.nodeEnv === 'production' && !isOperational;
  const message = shouldHideErrorDetails
    ? API_MESSAGES.INTERNAL_SERVER_ERROR
    : error.message || API_MESSAGES.INTERNAL_SERVER_ERROR;

  return sendErrorResponse(response, {
    statusCode,
    message,
    errors: error.details && error.details.length > 0 ? error.details : null,
  });
};

export default errorMiddleware;
