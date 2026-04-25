import { API_MESSAGES, HTTP_STATUS } from '../config/constants.js';
import ApiError from '../utils/apiError.js';

const notFoundMiddleware = (request, _response, next) => {
  next(
    new ApiError(
      HTTP_STATUS.NOT_FOUND,
      `${API_MESSAGES.ROUTE_NOT_FOUND} ${request.method} ${request.originalUrl}`,
    ),
  );
};

export default notFoundMiddleware;
