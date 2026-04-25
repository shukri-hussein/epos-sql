import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/apiError.js';
import normalizeEmail from '../../utils/normalizeEmail.js';
import {
  createCustomer,
  deleteCustomer,
  findAllCustomers,
  findCustomerByEmail,
  findCustomerById,
  findCustomerByPhone,
  updateCustomer,
} from './customers.repository.js';

const normalizeFullName = (fullName) => fullName.trim().replace(/\s+/g, ' ');

const normalizePhone = (phone) => phone.trim().replace(/\s+/g, '');

const normalizeCustomerEmail = (email) => {
  if (typeof email !== 'string') {
    return null;
  }

  const trimmedEmail = email.trim();
  return trimmedEmail.length > 0 ? normalizeEmail(trimmedEmail) : null;
};

const ensureCustomerExists = async (customerId) => {
  const customer = await findCustomerById(customerId);

  if (!customer) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, API_MESSAGES.CUSTOMER_NOT_FOUND);
  }

  return customer;
};

const ensurePhoneAvailable = async (phone, excludedCustomerId = null) => {
  const existingCustomer = await findCustomerByPhone(phone);

  if (existingCustomer && existingCustomer.customer_id !== excludedCustomerId) {
    throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.CUSTOMER_PHONE_EXISTS);
  }
};

const ensureEmailAvailable = async (email, excludedCustomerId = null) => {
  if (!email) {
    return;
  }

  const existingCustomer = await findCustomerByEmail(email);

  if (existingCustomer && existingCustomer.customer_id !== excludedCustomerId) {
    throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.CUSTOMER_EMAIL_EXISTS);
  }
};

const listCustomers = async (filters) =>
  findAllCustomers({
    search: filters.search,
    phone: filters.phone,
    email: filters.email,
  });

const getCustomerById = async (customerId) => ensureCustomerExists(customerId);

const createNewCustomer = async ({ fullName, phone, email }) => {
  const normalizedFullName = normalizeFullName(fullName);
  const normalizedPhone = normalizePhone(phone);
  const normalizedEmail = normalizeCustomerEmail(email);

  await ensurePhoneAvailable(normalizedPhone);
  await ensureEmailAvailable(normalizedEmail);

  try {
    return await createCustomer({
      fullName: normalizedFullName,
      phone: normalizedPhone,
      email: normalizedEmail,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      if (error.message.includes('uq_customers_email')) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          API_MESSAGES.CUSTOMER_EMAIL_EXISTS,
        );
      }

      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.CUSTOMER_PHONE_EXISTS);
    }

    throw error;
  }
};

const updateExistingCustomer = async (customerId, { fullName, phone, email }) => {
  await ensureCustomerExists(customerId);

  const normalizedFullName = normalizeFullName(fullName);
  const normalizedPhone = normalizePhone(phone);
  const normalizedEmail = normalizeCustomerEmail(email);

  await ensurePhoneAvailable(normalizedPhone, customerId);
  await ensureEmailAvailable(normalizedEmail, customerId);

  try {
    return await updateCustomer(customerId, {
      fullName: normalizedFullName,
      phone: normalizedPhone,
      email: normalizedEmail,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      if (error.message.includes('uq_customers_email')) {
        throw new ApiError(
          HTTP_STATUS.CONFLICT,
          API_MESSAGES.CUSTOMER_EMAIL_EXISTS,
        );
      }

      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.CUSTOMER_PHONE_EXISTS);
    }

    throw error;
  }
};

const removeCustomer = async (customerId) => {
  await ensureCustomerExists(customerId);

  try {
    await deleteCustomer(customerId);
  } catch (error) {
    if (error.code === 'ER_ROW_IS_REFERENCED_2') {
      throw new ApiError(
        HTTP_STATUS.CONFLICT,
        'Customer cannot be deleted because it is linked to existing records.',
      );
    }

    throw error;
  }
};

export {
  createNewCustomer,
  getCustomerById,
  listCustomers,
  removeCustomer,
  updateExistingCustomer,
};
