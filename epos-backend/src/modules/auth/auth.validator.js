const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validatePasswordStrength = (password) => password.trim().length >= 8;

const validateRegisterPayload = (request) => {
  const { full_name: fullName, email, password } = request.body;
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

  return errors;
};

const validateLoginPayload = (request) => {
  const { email, password } = request.body;
  const errors = [];

  if (typeof email !== 'string' || email.trim().length === 0) {
    errors.push({ field: 'email', message: 'email is required.' });
  } else if (!validateEmail(email.trim().toLowerCase())) {
    errors.push({ field: 'email', message: 'email must be a valid email address.' });
  }

  if (typeof password !== 'string' || password.trim().length === 0) {
    errors.push({ field: 'password', message: 'password is required.' });
  }

  return errors;
};

export { validateLoginPayload, validateRegisterPayload };
