import { API_MESSAGES, HTTP_STATUS } from '../config/constants.js';
import ApiError from '../utils/apiError.js';

const createRateLimiter = ({ windowMs, maxRequests }) => {
  const requestLog = new Map();

  return (request, _response, next) => {
    const key = request.ip;
    const now = Date.now();
    const windowStart = now - windowMs;
    const timestamps = requestLog.get(key) || [];
    const recentRequests = timestamps.filter((timestamp) => timestamp > windowStart);

    if (recentRequests.length >= maxRequests) {
      return next(
        new ApiError(
          HTTP_STATUS.TOO_MANY_REQUESTS,
          API_MESSAGES.TOO_MANY_REQUESTS,
        ),
      );
    }

    recentRequests.push(now);
    requestLog.set(key, recentRequests);

    return next();
  };
};

export default createRateLimiter;
