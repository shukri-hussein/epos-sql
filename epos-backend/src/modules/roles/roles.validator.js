const validateRoleId = (request) => {
  const roleId = Number(request.params.roleId);

  if (!Number.isInteger(roleId) || roleId <= 0) {
    return [
      {
        field: 'roleId',
        message: 'roleId must be a positive integer.',
      },
    ];
  }

  return [];
};

const validateRolePayload = (request) => {
  const { role_name: roleName } = request.body;

  const errors = [];

  if (typeof roleName !== 'string' || roleName.trim().length === 0) {
    errors.push({
      field: 'role_name',
      message: 'role_name is required.',
    });
  } else if (roleName.trim().length > 50) {
    errors.push({
      field: 'role_name',
      message: 'role_name must not exceed 50 characters.',
    });
  }

  return errors;
};

export { validateRoleId, validateRolePayload };
