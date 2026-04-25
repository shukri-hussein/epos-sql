import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import sendResponse from '../../utils/apiResponse.js';
import {
  checkoutOrder,
  createNewOrder,
  getOrderById,
  listOrders,
  removeOrder,
  updateExistingOrder,
} from './orders.service.js';

const normalizeNullableId = (value) => {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  return Number(value);
};

const getOrders = asyncHandler(async (request, response) => {
  const orders = await listOrders({
    cashierId: request.query.cashier_id
      ? Number(request.query.cashier_id)
      : null,
    customerId: request.query.customer_id
      ? Number(request.query.customer_id)
      : null,
    paymentMethod: request.query.payment_method?.trim().toUpperCase() || null,
    dateFrom: request.query.date_from || null,
    dateTo: request.query.date_to || null,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ORDERS_FETCHED,
    data: orders,
  });
});

const getOrder = asyncHandler(async (request, response) => {
  const order = await getOrderById(Number(request.params.orderId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ORDER_FETCHED,
    data: order,
  });
});

const checkout = asyncHandler(async (request, response) => {
  const order = await checkoutOrder(
    {
      customerId: normalizeNullableId(request.body.customer_id),
      cashierId: Number(request.body.cashier_id),
      paymentMethod: request.body.payment_method?.trim().toUpperCase(),
      items: request.body.items.map((item) => ({
        productId: Number(item.product_id),
        quantity: Number(item.quantity),
      })),
    },
    request.user,
  );

  return sendResponse(response, {
    statusCode: HTTP_STATUS.CREATED,
    message: API_MESSAGES.CHECKOUT_COMPLETED,
    data: order,
  });
});

const createOrder = asyncHandler(async (request, response) => {
  const order = await createNewOrder(
    {
      orderNumber: request.body.order_number,
      customerId: normalizeNullableId(request.body.customer_id),
      cashierId: Number(request.body.cashier_id),
      paymentMethod: request.body.payment_method?.trim().toUpperCase(),
      totalAmount: Number(request.body.total_amount),
    },
    request.user,
  );

  return sendResponse(response, {
    statusCode: HTTP_STATUS.CREATED,
    message: API_MESSAGES.ORDER_CREATED,
    data: order,
  });
});

const updateOrder = asyncHandler(async (request, response) => {
  const order = await updateExistingOrder(Number(request.params.orderId), {
    orderNumber: request.body.order_number,
    customerId: normalizeNullableId(request.body.customer_id),
    cashierId: Number(request.body.cashier_id),
    paymentMethod: request.body.payment_method?.trim().toUpperCase(),
    totalAmount: Number(request.body.total_amount),
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ORDER_UPDATED,
    data: order,
  });
});

const deleteOrder = asyncHandler(async (request, response) => {
  await removeOrder(Number(request.params.orderId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ORDER_DELETED,
  });
});

export { checkout, createOrder, deleteOrder, getOrder, getOrders, updateOrder };
