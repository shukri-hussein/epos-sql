import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import sendResponse from '../../utils/apiResponse.js';
import {
  createNewUser,
  getCurrentUserProfile,
  getUserById,
  listUsers,
  removeUser,
  updateExistingUser,
  updateExistingUserPassword,
  updateExistingUserStatus,
} from './users.service.js';

const createUser = asyncHandler(async (request, response) => {
  const user = await createNewUser({
    roleId: Number(request.body.role_id),
    fullName: request.body.full_name,
    email: request.body.email,
    password: request.body.password,
    isActive: request.body.is_active ?? true,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.CREATED,
    message: API_MESSAGES.USER_CREATED,
    data: user,
  });
});

const getUsers = asyncHandler(async (_request, response) => {
  const users = await listUsers();

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.USERS_FETCHED,
    data: users,
  });
});

const getUser = asyncHandler(async (request, response) => {
  const user = await getUserById(Number(request.params.userId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.USER_FETCHED,
    data: user,
  });
});

const getMe = asyncHandler(async (request, response) => {
  const user = await getCurrentUserProfile(Number(request.user.userId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.USER_PROFILE_FETCHED,
    data: user,
  });
});

const updateUser = asyncHandler(async (request, response) => {
  const user = await updateExistingUser(Number(request.params.userId), {
    roleId: Number(request.body.role_id),
    fullName: request.body.full_name,
    email: request.body.email,
    isActive: request.body.is_active,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.USER_UPDATED,
    data: user,
  });
});

const updateUserStatus = asyncHandler(async (request, response) => {
  const user = await updateExistingUserStatus(
    Number(request.params.userId),
    request.body.is_active,
  );

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.USER_STATUS_UPDATED,
    data: user,
  });
});

const updateUserPassword = asyncHandler(async (request, response) => {
  const user = await updateExistingUserPassword({
    userId: Number(request.params.userId),
    newPassword: request.body.new_password,
    currentPassword: request.body.current_password,
    actorUserId: request.user.userId,
    actorRoleName: request.user.roleName,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.USER_PASSWORD_UPDATED,
    data: user,
  });
});

const deleteUser = asyncHandler(async (request, response) => {
  await removeUser(Number(request.params.userId), Number(request.user.userId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.USER_DELETED,
  });
});

export {
  createUser,
  deleteUser,
  getMe,
  getUser,
  getUsers,
  updateUser,
  updateUserPassword,
  updateUserStatus,
};
