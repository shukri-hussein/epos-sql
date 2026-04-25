import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/apiError.js';
import { comparePassword, hashPassword } from '../../utils/hash.js';
import normalizeEmail from '../../utils/normalizeEmail.js';
import { serializeUser, serializeUsers } from '../../utils/userSerializer.js';
import {
  createUser,
  deleteUser,
  findAllUsers,
  findRoleById,
  findUserAuthById,
  findUserByEmail,
  findUserById,
  updateUser,
  updateUserPassword,
  updateUserStatus,
} from './users.repository.js';

const ensureUserExists = async (userId) => {
  const user = await findUserById(userId);

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, API_MESSAGES.USER_NOT_FOUND);
  }

  return user;
};

const ensureRoleExists = async (roleId) => {
  const role = await findRoleById(roleId);

  if (!role) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, API_MESSAGES.USER_ROLE_INVALID);
  }

  return role;
};

const ensureEmailAvailable = async (email, excludedUserId = null) => {
  const existingUser = await findUserByEmail(email);

  if (existingUser && existingUser.user_id !== excludedUserId) {
    throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.USER_EMAIL_EXISTS);
  }
};

const listUsers = async () => {
  const users = await findAllUsers();
  return serializeUsers(users);
};

const getUserById = async (userId) => {
  const user = await ensureUserExists(userId);
  return serializeUser(user);
};

const getCurrentUserProfile = async (authenticatedUserId) => {
  const user = await ensureUserExists(authenticatedUserId);
  return serializeUser(user);
};

const createNewUser = async ({ roleId, fullName, email, password, isActive = true }) => {
  await ensureRoleExists(roleId);

  const normalizedEmail = normalizeEmail(email);
  await ensureEmailAvailable(normalizedEmail);

  try {
    const createdUser = await createUser({
      roleId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash: await hashPassword(password),
      isActive,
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

const updateExistingUser = async (userId, { roleId, fullName, email, isActive }) => {
  const currentUser = await ensureUserExists(userId);

  await ensureRoleExists(roleId);

  const normalizedEmail = normalizeEmail(email);
  await ensureEmailAvailable(normalizedEmail, userId);

  try {
    const updatedUser = await updateUser(userId, {
      roleId,
      fullName: fullName.trim(),
      email: normalizedEmail,
      isActive,
    });

    return serializeUser(updatedUser || currentUser);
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

const updateExistingUserStatus = async (userId, isActive) => {
  await ensureUserExists(userId);
  const updatedUser = await updateUserStatus(userId, isActive);
  return serializeUser(updatedUser);
};

const updateExistingUserPassword = async ({
  userId,
  newPassword,
  currentPassword,
  actorUserId,
  actorRoleName,
}) => {
  const user = await findUserAuthById(userId);

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, API_MESSAGES.USER_NOT_FOUND);
  }

  const isAdmin = actorRoleName?.toUpperCase() === 'ADMIN';
  const isSelf = Number(actorUserId) === Number(userId);

  if (isSelf && !currentPassword) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.CURRENT_PASSWORD_REQUIRED,
    );
  }

  if (isSelf) {
    const passwordMatches = await comparePassword(
      currentPassword,
      user.password_hash,
    );

    if (!passwordMatches) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.CURRENT_PASSWORD_INCORRECT,
      );
    }
  }

  if (!isAdmin && !isSelf) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, API_MESSAGES.ACCESS_DENIED);
  }

  const updatedUser = await updateUserPassword(userId, await hashPassword(newPassword));
  return serializeUser(updatedUser);
};

const removeUser = async (userId, actorUserId) => {
  await ensureUserExists(userId);

  if (Number(userId) === Number(actorUserId)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      'You cannot delete your own account.',
    );
  }

  await deleteUser(userId);
};

export {
  createNewUser,
  getCurrentUserProfile,
  getUserById,
  listUsers,
  removeUser,
  updateExistingUser,
  updateExistingUserPassword,
  updateExistingUserStatus,
};
