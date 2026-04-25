import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import sendResponse from '../../utils/apiResponse.js';
import {
  createNewRole,
  findRoleById,
  listRoles,
  removeRole,
  updateExistingRole,
} from './roles.service.js';

const getRoles = asyncHandler(async (_request, response) => {
  const roles = await listRoles();

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ROLES_FETCHED,
    data: roles,
  });
});

const getRole = asyncHandler(async (request, response) => {
  const role = await findRoleById(Number(request.params.roleId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ROLE_FETCHED,
    data: role,
  });
});

const createRole = asyncHandler(async (request, response) => {
  const role = await createNewRole(request.body.role_name.trim());

  return sendResponse(response, {
    statusCode: HTTP_STATUS.CREATED,
    message: API_MESSAGES.ROLE_CREATED,
    data: role,
  });
});

const updateRole = asyncHandler(async (request, response) => {
  const role = await updateExistingRole(
    Number(request.params.roleId),
    request.body.role_name.trim(),
  );

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ROLE_UPDATED,
    data: role,
  });
});

const deleteRole = asyncHandler(async (request, response) => {
  await removeRole(Number(request.params.roleId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ROLE_DELETED,
  });
});

export { createRole, deleteRole, getRole, getRoles, updateRole };
