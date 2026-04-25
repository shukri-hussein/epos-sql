import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import sendResponse from '../../utils/apiResponse.js';
import {
  createNewOrderItem,
  getOrderItemById,
  listOrderItems,
  removeOrderItem,
  updateExistingOrderItem,
} from './order-items.service.js';

const getOrderItems = asyncHandler(async (request, response) => {
  const orderItems = await listOrderItems({
    orderId: request.query.order_id ? Number(request.query.order_id) : null,
    productId: request.query.product_id ? Number(request.query.product_id) : null,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ORDER_ITEMS_FETCHED,
    data: orderItems,
  });
});

const getOrderItem = asyncHandler(async (request, response) => {
  const orderItem = await getOrderItemById(Number(request.params.orderItemId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ORDER_ITEM_FETCHED,
    data: orderItem,
  });
});

const createOrderItem = asyncHandler(async (request, response) => {
  const orderItem = await createNewOrderItem({
    orderId: Number(request.body.order_id),
    productId: Number(request.body.product_id),
    quantity: Number(request.body.quantity),
    unitPrice: Number(request.body.unit_price),
    lineTotal:
      request.body.line_total !== undefined ? Number(request.body.line_total) : null,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.CREATED,
    message: API_MESSAGES.ORDER_ITEM_CREATED,
    data: orderItem,
  });
});

const updateOrderItem = asyncHandler(async (request, response) => {
  const orderItem = await updateExistingOrderItem(Number(request.params.orderItemId), {
    orderId: Number(request.body.order_id),
    productId: Number(request.body.product_id),
    quantity: Number(request.body.quantity),
    unitPrice: Number(request.body.unit_price),
    lineTotal:
      request.body.line_total !== undefined ? Number(request.body.line_total) : null,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ORDER_ITEM_UPDATED,
    data: orderItem,
  });
});

const deleteOrderItem = asyncHandler(async (request, response) => {
  await removeOrderItem(Number(request.params.orderItemId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.ORDER_ITEM_DELETED,
  });
});

export {
  createOrderItem,
  deleteOrderItem,
  getOrderItem,
  getOrderItems,
  updateOrderItem,
};
