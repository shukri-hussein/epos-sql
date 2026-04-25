import { HTTP_STATUS, API_MESSAGES } from '../config/constants.js';
import ApiError from '../utils/apiError.js';

const validate = (validator) => (request, _response, next) => {
  const errors = validator(request).filter(Boolean);

  if (errors.length > 0) {
    return next(
      new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.VALIDATION_FAILED,
        errors,
      ),
    );
  }

  return next();
};

export default validate;
