import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/apiError.js';
import {
  createRole,
  deleteRole,
  getAllRoles,
  getRoleById,
  getRoleByName,
  updateRole,
} from './roles.repository.js';

const listRoles = async () => getAllRoles();

const findRoleById = async (roleId) => {
  const role = await getRoleById(roleId);

  if (!role) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, API_MESSAGES.ROLE_NOT_FOUND);
  }

  return role;
};

const createNewRole = async (roleName) => {
  const existingRole = await getRoleByName(roleName);

  if (existingRole) {
    throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.ROLE_NAME_EXISTS);
  }

  try {
    return await createRole(roleName);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.ROLE_NAME_EXISTS);
    }

    throw error;
  }
};

const updateExistingRole = async (roleId, roleName) => {
  const currentRole = await findRoleById(roleId);

  if (currentRole.role_name === roleName) {
    return currentRole;
  }

  const existingRole = await getRoleByName(roleName);

  if (existingRole && existingRole.role_id !== roleId) {
    throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.ROLE_NAME_EXISTS);
  }

  try {
    return await updateRole(roleId, roleName);
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.ROLE_NAME_EXISTS);
    }

    throw error;
  }
};

const removeRole = async (roleId) => {
  await findRoleById(roleId);

  try {
    await deleteRole(roleId);
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.ROLE_IN_USE);
    }

    throw error;
  }
};

export {
  createNewRole,
  findRoleById,
  listRoles,
  removeRole,
  updateExistingRole,
};
