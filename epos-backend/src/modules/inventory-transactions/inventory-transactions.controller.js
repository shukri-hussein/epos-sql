import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import sendResponse from '../../utils/apiResponse.js';
import {
  createNewInventoryTransaction,
  getInventoryTransactionById,
  listInventoryTransactions,
} from './inventory-transactions.service.js';

const normalizeNullableId = (value) => {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  return Number(value);
};

const getInventoryTransactions = asyncHandler(async (request, response) => {
  const inventoryTransactions = await listInventoryTransactions({
    productId: request.query.product_id ? Number(request.query.product_id) : null,
    orderId: request.query.order_id ? Number(request.query.order_id) : null,
    transactionType: request.query.transaction_type?.trim().toUpperCase() || null,
    dateFrom: request.query.date_from || null,
    dateTo: request.query.date_to || null,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.INVENTORY_TRANSACTIONS_FETCHED,
    data: inventoryTransactions,
  });
});

const getInventoryTransaction = asyncHandler(async (request, response) => {
  const inventoryTransaction = await getInventoryTransactionById(
    Number(request.params.inventoryTxnId),
  );

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.INVENTORY_TRANSACTION_FETCHED,
    data: inventoryTransaction,
  });
});

const createInventoryTransaction = asyncHandler(async (request, response) => {
  const inventoryTransaction = await createNewInventoryTransaction({
    productId: Number(request.body.product_id),
    orderId: normalizeNullableId(request.body.order_id),
    transactionType: request.body.transaction_type?.trim().toUpperCase(),
    quantityChange: Number(request.body.quantity_change),
    balanceAfter:
      request.body.balance_after !== undefined
        ? Number(request.body.balance_after)
        : null,
  });

  return sendResponse(response, {
    statusCode: HTTP_STATUS.CREATED,
    message: API_MESSAGES.INVENTORY_TRANSACTION_CREATED,
    data: inventoryTransaction,
  });
});

export {
  createInventoryTransaction,
  getInventoryTransaction,
  getInventoryTransactions,
};
