import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import env from '../../config/env.js';
import ApiError from '../../utils/apiError.js';
import { comparePassword, hashPassword } from '../../utils/hash.js';
import { generateToken } from '../../utils/jwt.js';
import normalizeEmail from '../../utils/normalizeEmail.js';
import { serializeUser } from '../../utils/userSerializer.js';
import {
  createUser,
  findRoleById,
  findUserByEmail,
  findUserWithRoleById,
} from './auth.repository.js';

const buildAuthResponse = (user) => ({
  user: serializeUser(user),
  token: generateToken(user),
});

const registerUser = async ({ fullName, email, password }) => {
  if (!env.auth.publicRegistrationEnabled) {
    throw new ApiError(
      HTTP_STATUS.FORBIDDEN,
      API_MESSAGES.REGISTRATION_DISABLED,
    );
  }

  const normalizedEmail = normalizeEmail(email);
  const existingUser = await findUserByEmail(normalizedEmail);

  if (existingUser) {
    throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.USER_EMAIL_EXISTS);
  }

  const defaultRole = await findRoleById(env.auth.defaultRegisterRoleId);

  if (!defaultRole) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, API_MESSAGES.USER_ROLE_INVALID);
  }

  try {
    const createdUser = await createUser({
      roleId: defaultRole.role_id,
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
    });

    return serializeUser(createdUser);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.USER_EMAIL_EXISTS);
    }

    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, API_MESSAGES.USER_ROLE_INVALID);
    }

    throw error;
  }
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = normalizeEmail(email);
  const user = await findUserByEmail(normalizedEmail);

  if (!user) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      API_MESSAGES.INVALID_CREDENTIALS,
    );
  }

  if (!Boolean(user.is_active)) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, API_MESSAGES.INACTIVE_USER);
  }

  const passwordMatches = await comparePassword(password, user.password_hash);

  if (!passwordMatches) {
    throw new ApiError(
      HTTP_STATUS.UNAUTHORIZED,
      API_MESSAGES.INVALID_CREDENTIALS,
    );
  }

  return buildAuthResponse(user);
};

const getAuthenticatedUser = async (userId) => {
  const user = await findUserWithRoleById(userId);

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, API_MESSAGES.USER_NOT_FOUND);
  }

  if (!Boolean(user.is_active)) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, API_MESSAGES.INACTIVE_USER);
  }

  return serializeUser(user);
};

const logoutUser = async () => ({
  info: API_MESSAGES.LOGOUT_INFORMATION,
});

export { getAuthenticatedUser, loginUser, logoutUser, registerUser };
