import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/apiError.js';
import {
  createOrderItem,
  deleteOrderItem,
  findAllOrderItems,
  findOrderById,
  findOrderItemById,
  findProductById,
  updateOrderItem,
} from './order-items.repository.js';

const roundMoney = (value) => Number.parseFloat(Number(value).toFixed(2));

const calculateLineTotal = (quantity, unitPrice) => roundMoney(quantity * unitPrice);

const ensureOrderItemExists = async (orderItemId) => {
  const orderItem = await findOrderItemById(orderItemId);

  if (!orderItem) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, API_MESSAGES.ORDER_ITEM_NOT_FOUND);
  }

  return orderItem;
};

const ensureOrderExists = async (orderId) => {
  const order = await findOrderById(orderId);

  if (!order) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.ORDER_ITEM_ORDER_NOT_FOUND,
    );
  }

  return order;
};

const ensureProductExists = async (productId) => {
  const product = await findProductById(productId);

  if (!product) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.ORDER_ITEM_PRODUCT_NOT_FOUND,
    );
  }

  return product;
};

const ensureLineTotalConsistent = (providedLineTotal, calculatedLineTotal) => {
  if (providedLineTotal === undefined || providedLineTotal === null || providedLineTotal === '') {
    return;
  }

  if (roundMoney(providedLineTotal) !== calculatedLineTotal) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.ORDER_ITEM_LINE_TOTAL_MISMATCH,
    );
  }
};

const listOrderItems = async (filters) =>
  findAllOrderItems({
    orderId: filters.orderId,
    productId: filters.productId,
  });

const getOrderItemById = async (orderItemId) => ensureOrderItemExists(orderItemId);

const createNewOrderItem = async ({
  orderId,
  productId,
  quantity,
  unitPrice,
  lineTotal,
}) => {
  await ensureOrderExists(orderId);
  await ensureProductExists(productId);

  const calculatedLineTotal = calculateLineTotal(quantity, unitPrice);
  ensureLineTotalConsistent(lineTotal, calculatedLineTotal);

  try {
    return await createOrderItem({
      orderId,
      productId,
      quantity,
      unitPrice,
      lineTotal: calculatedLineTotal,
    });
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.ORDER_ITEM_PRODUCT_NOT_FOUND,
      );
    }

    throw error;
  }
};

const updateExistingOrderItem = async (
  orderItemId,
  { orderId, productId, quantity, unitPrice, lineTotal },
) => {
  await ensureOrderItemExists(orderItemId);
  await ensureOrderExists(orderId);
  await ensureProductExists(productId);

  const calculatedLineTotal = calculateLineTotal(quantity, unitPrice);
  ensureLineTotalConsistent(lineTotal, calculatedLineTotal);

  try {
    return await updateOrderItem(orderItemId, {
      orderId,
      productId,
      quantity,
      unitPrice,
      lineTotal: calculatedLineTotal,
    });
  } catch (error) {
    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.ORDER_ITEM_PRODUCT_NOT_FOUND,
      );
    }

    throw error;
  }
};

const removeOrderItem = async (orderItemId) => {
  await ensureOrderItemExists(orderItemId);
  await deleteOrderItem(orderItemId);
};

export {
  createNewOrderItem,
  getOrderItemById,
  listOrderItems,
  removeOrderItem,
  updateExistingOrderItem,
};
