import { API_MESSAGES, HTTP_STATUS } from '../config/constants.js';
import ApiError from '../utils/apiError.js';
import { verifyToken } from '../utils/jwt.js';

const extractToken = (authorizationHeader = '') => {
  const [scheme, token] = authorizationHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return null;
  }

  return token;
};

const authenticate = (request, _response, next) => {
  const token = extractToken(request.headers.authorization);

  if (!token) {
    return next(
      new ApiError(
        HTTP_STATUS.UNAUTHORIZED,
        API_MESSAGES.AUTHENTICATION_REQUIRED,
      ),
    );
  }

  try {
    const payload = verifyToken(token);

    request.user = {
      userId: payload.user_id ?? payload.sub,
      roleId: payload.role_id ?? null,
      roleName: payload.role_name ?? null,
      email: payload.email ?? null,
      isActive: payload.is_active ?? true,
    };

    if (!request.user.userId) {
      throw new ApiError(HTTP_STATUS.UNAUTHORIZED, API_MESSAGES.INVALID_TOKEN);
    }

    if (request.user.isActive === false) {
      throw new ApiError(HTTP_STATUS.FORBIDDEN, API_MESSAGES.INACTIVE_USER);
    }

    return next();
  } catch (error) {
    const authError =
      error instanceof ApiError
        ? error
        : new ApiError(HTTP_STATUS.UNAUTHORIZED, API_MESSAGES.INVALID_TOKEN);

    return next(authError);
  }
};

export default authenticate;
