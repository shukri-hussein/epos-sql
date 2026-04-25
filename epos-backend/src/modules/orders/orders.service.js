import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/apiError.js';
import generateOrderNumber from '../../utils/generateOrderNumber.js';
import { createStockLevelNotification } from '../notifications/notifications.service.js';
import {
  beginOrderTransaction,
  createOrder,
  createInventoryTransactionTx,
  createOrderItemTx,
  createOrderTx,
  deleteOrder,
  findAllOrders,
  findCashierById,
  findCashierByIdTx,
  findCustomerById,
  findCustomerByIdTx,
  findOrderById,
  findOrderByOrderNumber,
  findProductsByIdsForUpdate,
  updateOrder,
  updateProductStockTx,
} from './orders.repository.js';

const VALID_PAYMENT_METHODS = ['CASH', 'MOBILE'];
const roundMoney = (value) => Number.parseFloat(Number(value).toFixed(2));

const normalizeOrderNumber = (orderNumber) =>
  orderNumber.trim().replace(/\s+/g, '').toUpperCase();

const ensureOrderExists = async (orderId) => {
  const order = await findOrderById(orderId);

  if (!order) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, API_MESSAGES.ORDER_NOT_FOUND);
  }

  return order;
};

const ensureOrderNumberAvailable = async (orderNumber, excludedOrderId = null) => {
  const existingOrder = await findOrderByOrderNumber(orderNumber);

  if (existingOrder && existingOrder.order_id !== excludedOrderId) {
    throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.ORDER_NUMBER_EXISTS);
  }
};

const ensureCustomerExists = async (customerId) => {
  if (customerId === null) {
    return null;
  }

  const customer = await findCustomerById(customerId);

  if (!customer) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.ORDER_CUSTOMER_NOT_FOUND,
    );
  }

  return customer;
};

const ensureCashierExists = async (cashierId) => {
  const cashier = await findCashierById(cashierId);

  if (!cashier || !Boolean(cashier.is_active)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.ORDER_CASHIER_NOT_FOUND,
    );
  }

  return cashier;
};

const ensurePaymentMethodValid = (paymentMethod) => {
  if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.INVALID_PAYMENT_METHOD,
    );
  }
};

const resolveOrderNumber = async (providedOrderNumber) => {
  if (providedOrderNumber && providedOrderNumber.trim().length > 0) {
    const normalizedOrderNumber = normalizeOrderNumber(providedOrderNumber);
    await ensureOrderNumberAvailable(normalizedOrderNumber);
    return normalizedOrderNumber;
  }

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const generatedOrderNumber = generateOrderNumber();
    const existingOrder = await findOrderByOrderNumber(generatedOrderNumber);

    if (!existingOrder) {
      return generatedOrderNumber;
    }
  }

  throw new ApiError(
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    'Unable to generate a unique order number.',
  );
};

const resolveOrderNumberTx = async (connection) => {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const generatedOrderNumber = generateOrderNumber();
    const [existingOrder] = await connection.query(
      `
        SELECT order_id
        FROM orders
        WHERE order_number = ?
        LIMIT 1
      `,
      [generatedOrderNumber],
    );

    if (existingOrder.length === 0) {
      return generatedOrderNumber;
    }
  }

  throw new ApiError(
    HTTP_STATUS.INTERNAL_SERVER_ERROR,
    'Unable to generate a unique order number.',
  );
};

const aggregateCheckoutItems = (items) => {
  const aggregatedItems = new Map();

  for (const item of items) {
    const currentItem = aggregatedItems.get(item.productId);

    if (currentItem) {
      currentItem.quantity += item.quantity;
      continue;
    }

    aggregatedItems.set(item.productId, {
      productId: item.productId,
      quantity: item.quantity,
    });
  }

  return [...aggregatedItems.values()];
};

const listOrders = async (filters) =>
  findAllOrders({
    cashierId: filters.cashierId,
    customerId: filters.customerId,
    paymentMethod: filters.paymentMethod,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
  });

const getOrderById = async (orderId) => ensureOrderExists(orderId);

const createNewOrder = async (
  { orderNumber, customerId, cashierId, paymentMethod, totalAmount },
  actor,
) => {
  const resolvedCashierId =
    actor.roleName?.toUpperCase() === 'ADMIN' ? cashierId : Number(actor.userId);

  await ensureCustomerExists(customerId);
  await ensureCashierExists(resolvedCashierId);
  ensurePaymentMethodValid(paymentMethod);

  const resolvedOrderNumber = await resolveOrderNumber(orderNumber);

  try {
    return await createOrder({
      orderNumber: resolvedOrderNumber,
      customerId,
      cashierId: resolvedCashierId,
      paymentMethod,
      totalAmount,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.ORDER_NUMBER_EXISTS);
    }

    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.ORDER_CUSTOMER_NOT_FOUND,
      );
    }

    throw error;
  }
};

const checkoutOrder = async (
  { customerId, cashierId, paymentMethod, items },
  actor,
) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, API_MESSAGES.CHECKOUT_ITEMS_REQUIRED);
  }

  const resolvedCashierId =
    actor.roleName?.toUpperCase() === 'ADMIN' ? cashierId : Number(actor.userId);

  ensurePaymentMethodValid(paymentMethod);

  const connection = await beginOrderTransaction();

  try {
    const customer =
      customerId === null ? null : await findCustomerByIdTx(connection, customerId);

    if (customerId !== null && !customer) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.ORDER_CUSTOMER_NOT_FOUND,
      );
    }

    const cashier = await findCashierByIdTx(connection, resolvedCashierId);

    if (!cashier || !Boolean(cashier.is_active)) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.ORDER_CASHIER_NOT_FOUND,
      );
    }

    const aggregatedItems = aggregateCheckoutItems(items);
    const productIds = aggregatedItems.map((item) => item.productId);
    const products = await findProductsByIdsForUpdate(connection, productIds);
    const productsById = new Map(products.map((product) => [product.product_id, product]));

    const orderItems = aggregatedItems.map((item) => {
      const product = productsById.get(item.productId);

      if (!product) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          API_MESSAGES.CHECKOUT_PRODUCT_NOT_FOUND,
        );
      }

      if (!Boolean(product.is_active)) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          `${API_MESSAGES.CHECKOUT_PRODUCT_INACTIVE} ${product.product_name}`,
        );
      }

      if (product.stock_quantity < item.quantity) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          `${API_MESSAGES.CHECKOUT_INSUFFICIENT_STOCK} ${product.product_name}`,
        );
      }

      const unitPrice = roundMoney(product.unit_price);
      const lineTotal = roundMoney(item.quantity * unitPrice);
      const newStockQuantity = product.stock_quantity - item.quantity;

      return {
        productId: product.product_id,
        productName: product.product_name,
        sku: product.sku,
        quantity: item.quantity,
        unitPrice,
        lineTotal,
        newStockQuantity,
        lowStockThreshold: product.low_stock_threshold,
      };
    });

    const totalAmount = roundMoney(
      orderItems.reduce((sum, item) => sum + item.lineTotal, 0),
    );

    const orderNumber = await resolveOrderNumberTx(connection);
    const orderId = await createOrderTx(connection, {
      orderNumber,
      customerId,
      cashierId: resolvedCashierId,
      paymentMethod,
      totalAmount,
    });

    for (const item of orderItems) {
      await createOrderItemTx(connection, {
        orderId,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        lineTotal: item.lineTotal,
      });

      await updateProductStockTx(connection, item.productId, item.newStockQuantity);

      await createInventoryTransactionTx(connection, {
        productId: item.productId,
        orderId,
        quantityChange: -item.quantity,
        balanceAfter: item.newStockQuantity,
      });

      await createStockLevelNotification(
        {
          productId: item.productId,
          productName: item.productName,
          stockQuantity: item.newStockQuantity,
          lowStockThreshold: item.lowStockThreshold,
        },
        connection,
      );
    }

    await connection.commit();

    return {
      order_id: orderId,
      order_number: orderNumber,
      customer_id: customerId,
      customer_name: customer?.full_name ?? null,
      cashier_id: resolvedCashierId,
      cashier_name: cashier.full_name,
      payment_method: paymentMethod,
      total_amount: totalAmount,
      items: orderItems.map((item) => ({
        product_id: item.productId,
        product_name: item.productName,
        sku: item.sku,
        quantity: item.quantity,
        unit_price: item.unitPrice,
        line_total: item.lineTotal,
      })),
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const updateExistingOrder = async (
  orderId,
  { orderNumber, customerId, cashierId, paymentMethod, totalAmount },
) => {
  await ensureOrderExists(orderId);
  await ensureCustomerExists(customerId);
  await ensureCashierExists(cashierId);
  ensurePaymentMethodValid(paymentMethod);

  const normalizedOrderNumber = normalizeOrderNumber(orderNumber);
  await ensureOrderNumberAvailable(normalizedOrderNumber, orderId);

  try {
    return await updateOrder(orderId, {
      orderNumber: normalizedOrderNumber,
      customerId,
      cashierId,
      paymentMethod,
      totalAmount,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      throw new ApiError(HTTP_STATUS.CONFLICT, API_MESSAGES.ORDER_NUMBER_EXISTS);
    }

    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.ORDER_CUSTOMER_NOT_FOUND,
      );
    }

    throw error;
  }
};

const removeOrder = async (orderId) => {
  await ensureOrderExists(orderId);
  await deleteOrder(orderId);
};

export {
  checkoutOrder,
  createNewOrder,
  getOrderById,
  listOrders,
  removeOrder,
  updateExistingOrder,
};
