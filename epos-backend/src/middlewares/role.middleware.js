import { API_MESSAGES, HTTP_STATUS } from '../config/constants.js';
import ApiError from '../utils/apiError.js';

const authorize = (...allowedRoles) => (request, _response, next) => {
  const roleName = request.user?.roleName?.toUpperCase();

  if (!roleName || !allowedRoles.map((role) => role.toUpperCase()).includes(roleName)) {
    return next(new ApiError(HTTP_STATUS.FORBIDDEN, API_MESSAGES.ACCESS_DENIED));
  }

  return next();
};

const authorizeSelfOrAdmin = (paramKey = 'userId') => (request, _response, next) => {
  const authenticatedUserId = Number(request.user?.userId);
  const requestedUserId = Number(request.params[paramKey]);
  const roleName = request.user?.roleName?.toUpperCase();

  if (roleName === 'ADMIN' || authenticatedUserId === requestedUserId) {
    return next();
  }

  return next(new ApiError(HTTP_STATUS.FORBIDDEN, API_MESSAGES.ACCESS_DENIED));
};

export { authorize, authorizeSelfOrAdmin };
