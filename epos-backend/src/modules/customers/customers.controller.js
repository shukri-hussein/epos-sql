import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import sendResponse from '../../utils/apiResponse.js';
import {
  createNewCustomer,
  getCustomerById,
  listCustomers,
  removeCustomer,
  updateExistingCustomer,
} from './customers.service.js';

const getCustomers = asyncHandler(async (request, response) => {
  const customers = await listCustomers({
    search: request.query.search?.trim() || null,
    phone: request.query.phone?.trim() || null,
    email: request.query.email?.trim().toLowerCase() || null,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.CUSTOMERS_FETCHED,
    data: customers,
  });
});

const getCustomer = asyncHandler(async (request, response) => {
  const customer = await getCustomerById(Number(request.params.customerId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.CUSTOMER_FETCHED,
    data: customer,
  });
});

const createCustomer = asyncHandler(async (request, response) => {
  const customer = await createNewCustomer({
    fullName: request.body.full_name,
    phone: request.body.phone,
    email: request.body.email,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.CREATED,
    message: API_MESSAGES.CUSTOMER_CREATED,
    data: customer,
  });
});

const updateCustomer = asyncHandler(async (request, response) => {
  const customer = await updateExistingCustomer(Number(request.params.customerId), {
    fullName: request.body.full_name,
    phone: request.body.phone,
    email: request.body.email,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.CUSTOMER_UPDATED,
    data: customer,
  });
});

const deleteCustomer = asyncHandler(async (request, response) => {
  await removeCustomer(Number(request.params.customerId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.CUSTOMER_DELETED,
  });
});

export {
  createCustomer,
  deleteCustomer,
  getCustomer,
  getCustomers,
  updateCustomer,
};
