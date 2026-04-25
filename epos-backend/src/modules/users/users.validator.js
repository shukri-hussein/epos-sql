const validateUserId = (request) => {
  const userId = Number(request.params.userId);

  if (!Number.isInteger(userId) || userId <= 0) {
    return [
      {
        field: 'userId',
        message: 'userId must be a positive integer.',
      },
    ];
  }

  return [];
};

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validatePasswordStrength = (password) => password.trim().length >= 8;

const validateCreateUserPayload = (request) => {
  const { full_name: fullName, email, password, role_id: roleId, is_active: isActive } =
    request.body;

  const errors = [];

  if (typeof fullName !== 'string' || fullName.trim().length === 0) {
    errors.push({ field: 'full_name', message: 'full_name is required.' });
  } else if (fullName.trim().length > 150) {
    errors.push({
      field: 'full_name',
      message: 'full_name must not exceed 150 characters.',
    });
  }

  if (typeof email !== 'string' || email.trim().length === 0) {
    errors.push({ field: 'email', message: 'email is required.' });
  } else if (!validateEmail(email.trim().toLowerCase())) {
    errors.push({ field: 'email', message: 'email must be a valid email address.' });
  }

  if (typeof password !== 'string' || password.trim().length === 0) {
    errors.push({ field: 'password', message: 'password is required.' });
  } else if (!validatePasswordStrength(password)) {
    errors.push({
      field: 'password',
      message: 'password must be at least 8 characters long.',
    });
  }

  if (!Number.isInteger(Number(roleId)) || Number(roleId) <= 0) {
    errors.push({ field: 'role_id', message: 'role_id must be a positive integer.' });
  }

  if (isActive !== undefined && typeof isActive !== 'boolean') {
    errors.push({ field: 'is_active', message: 'is_active must be a boolean value.' });
  }

  return errors;
};

const validateUpdateUserPayload = (request) => {
  const { full_name: fullName, email, role_id: roleId, is_active: isActive } =
    request.body;

  const errors = [];

  if (typeof fullName !== 'string' || fullName.trim().length === 0) {
    errors.push({ field: 'full_name', message: 'full_name is required.' });
  } else if (fullName.trim().length > 150) {
    errors.push({
      field: 'full_name',
      message: 'full_name must not exceed 150 characters.',
    });
  }

  if (typeof email !== 'string' || email.trim().length === 0) {
    errors.push({ field: 'email', message: 'email is required.' });
  } else if (!validateEmail(email.trim().toLowerCase())) {
    errors.push({ field: 'email', message: 'email must be a valid email address.' });
  }

  if (!Number.isInteger(Number(roleId)) || Number(roleId) <= 0) {
    errors.push({ field: 'role_id', message: 'role_id must be a positive integer.' });
  }

  if (typeof isActive !== 'boolean') {
    errors.push({ field: 'is_active', message: 'is_active must be a boolean value.' });
  }

  if ('password' in request.body || 'password_hash' in request.body) {
    errors.push({
      field: 'password',
      message: 'password updates are not allowed on this endpoint.',
    });
  }

  return errors;
};

const validateUserStatusPayload = (request) => {
  if (typeof request.body.is_active !== 'boolean') {
    return [
      {
        field: 'is_active',
        message: 'is_active must be a boolean value.',
      },
    ];
  }

  return [];
};

const validateUserPasswordPayload = (request) => {
  const { new_password: newPassword, current_password: currentPassword } = request.body;
  const errors = [];

  if (typeof newPassword !== 'string' || newPassword.trim().length === 0) {
    errors.push({
      field: 'new_password',
      message: 'new_password is required.',
    });
  } else if (!validatePasswordStrength(newPassword)) {
    errors.push({
      field: 'new_password',
      message: 'new_password must be at least 8 characters long.',
    });
  }

  if (
    currentPassword !== undefined &&
    (typeof currentPassword !== 'string' || currentPassword.trim().length === 0)
  ) {
    errors.push({
      field: 'current_password',
      message: 'current_password must be a non-empty string when provided.',
    });
  }

  return errors;
};

export {
  validateCreateUserPayload,
  validateUpdateUserPayload,
  validateUserId,
  validateUserPasswordPayload,
  validateUserStatusPayload,
};
