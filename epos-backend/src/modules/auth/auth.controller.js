import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import sendResponse from '../../utils/apiResponse.js';
import {
  getAuthenticatedUser,
  loginUser,
  logoutUser,
  registerUser,
} from './auth.service.js';

const register = asyncHandler(async (request, response) => {
  const user = await registerUser({
    fullName: request.body.full_name,
    email: request.body.email,
    password: request.body.password,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.CREATED,
    message: API_MESSAGES.REGISTRATION_SUCCESSFUL,
    data: user,
  });
});

const login = asyncHandler(async (request, response) => {
  const authPayload = await loginUser({
    email: request.body.email,
    password: request.body.password,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.LOGIN_SUCCESSFUL,
    data: authPayload,
  });
});

const me = asyncHandler(async (request, response) => {
  const user = await getAuthenticatedUser(Number(request.user.userId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.AUTH_ME_FETCHED,
    data: user,
  });
});

const logout = asyncHandler(async (_request, response) => {
  const result = await logoutUser();

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: result.info,
  });
});

export { login, logout, me, register };
