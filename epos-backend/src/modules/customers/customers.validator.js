const validatePositiveInteger = (value) =>
  Number.isInteger(Number(value)) && Number(value) > 0;

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const validateCustomerId = (request) => {
  if (!validatePositiveInteger(request.params.customerId)) {
    return [
      {
        field: 'customerId',
        message: 'customerId must be a positive integer.',
      },
    ];
  }

  return [];
};

const validateCustomerPayload = (request) => {
  const { full_name: fullName, phone, email } = request.body;
  const errors = [];

  if (typeof fullName !== 'string' || fullName.trim().length === 0) {
    errors.push({
      field: 'full_name',
      message: 'full_name is required.',
    });
  } else if (fullName.trim().replace(/\s+/g, ' ').length > 150) {
    errors.push({
      field: 'full_name',
      message: 'full_name must not exceed 150 characters.',
    });
  }

  if (typeof phone !== 'string' || phone.trim().length === 0) {
    errors.push({
      field: 'phone',
      message: 'phone is required.',
    });
  } else if (phone.trim().length > 30) {
    errors.push({
      field: 'phone',
      message: 'phone must not exceed 30 characters.',
    });
  }

  if (email !== undefined && email !== null && String(email).trim().length > 0) {
    if (typeof email !== 'string') {
      errors.push({
        field: 'email',
        message: 'email must be a string when provided.',
      });
    } else if (!validateEmail(email.trim().toLowerCase())) {
      errors.push({
        field: 'email',
        message: 'email must be a valid email address.',
      });
    } else if (email.trim().length > 150) {
      errors.push({
        field: 'email',
        message: 'email must not exceed 150 characters.',
      });
    }
  }

  return errors;
};

const validateCustomerQuery = (request) => {
  const { email } = request.query;
  const errors = [];

  if (email !== undefined && String(email).trim().length > 0) {
    if (!validateEmail(String(email).trim().toLowerCase())) {
      errors.push({
        field: 'email',
        message: 'email must be a valid email address when provided.',
      });
    }
  }

  return errors;
};

export {
  validateCustomerId,
  validateCustomerPayload,
  validateCustomerQuery,
};
