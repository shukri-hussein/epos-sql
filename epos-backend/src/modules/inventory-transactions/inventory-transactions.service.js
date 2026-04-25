import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/apiError.js';
import {
  createInventoryAdjustmentNotification,
  createStockLevelNotification,
} from '../notifications/notifications.service.js';
import {
  beginInventoryTransaction,
  createInventoryTransaction,
  findAllInventoryTransactions,
  findInventoryTransactionById,
  findOrderById,
  findProductById,
  findProductByIdForUpdate,
  updateProductStock,
} from './inventory-transactions.repository.js';

const VALID_TRANSACTION_TYPES = ['SALE', 'RESTOCK', 'ADJUSTMENT'];

const ensureInventoryTransactionExists = async (inventoryTxnId) => {
  const inventoryTransaction = await findInventoryTransactionById(inventoryTxnId);

  if (!inventoryTransaction) {
    throw new ApiError(
      HTTP_STATUS.NOT_FOUND,
      API_MESSAGES.INVENTORY_TRANSACTION_NOT_FOUND,
    );
  }

  return inventoryTransaction;
};

const ensureProductExists = async (productId) => {
  const product = await findProductById(productId);

  if (!product) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.INVENTORY_PRODUCT_NOT_FOUND,
    );
  }

  return product;
};

const ensureOrderExists = async (orderId) => {
  if (orderId === null) {
    return null;
  }

  const order = await findOrderById(orderId);

  if (!order) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.INVENTORY_ORDER_NOT_FOUND,
    );
  }

  return order;
};

const validateTransactionMeaning = (transactionType, quantityChange) => {
  if (!VALID_TRANSACTION_TYPES.includes(transactionType)) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.INVENTORY_INVALID_TRANSACTION_TYPE,
    );
  }

  if (transactionType === 'SALE' && quantityChange >= 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.INVENTORY_INVALID_SALE_QUANTITY,
    );
  }

  if (transactionType === 'RESTOCK' && quantityChange <= 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.INVENTORY_INVALID_RESTOCK_QUANTITY,
    );
  }

  if (transactionType === 'ADJUSTMENT' && quantityChange === 0) {
    throw new ApiError(
      HTTP_STATUS.BAD_REQUEST,
      API_MESSAGES.INVENTORY_INVALID_ADJUSTMENT_QUANTITY,
    );
  }
};

const listInventoryTransactions = async (filters) =>
  findAllInventoryTransactions({
    productId: filters.productId,
    orderId: filters.orderId,
    transactionType: filters.transactionType,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
  });

const getInventoryTransactionById = async (inventoryTxnId) =>
  ensureInventoryTransactionExists(inventoryTxnId);

const createNewInventoryTransaction = async ({
  productId,
  orderId,
  transactionType,
  quantityChange,
  balanceAfter,
}) => {
  await ensureProductExists(productId);
  await ensureOrderExists(orderId);
  validateTransactionMeaning(transactionType, quantityChange);

  const connection = await beginInventoryTransaction();

  try {
    const lockedProduct = await findProductByIdForUpdate(connection, productId);

    if (!lockedProduct) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.INVENTORY_PRODUCT_NOT_FOUND,
      );
    }

    const calculatedBalanceAfter = lockedProduct.stock_quantity + quantityChange;

    if (calculatedBalanceAfter < 0) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.INVENTORY_NEGATIVE_BALANCE,
      );
    }

    if (
      balanceAfter !== null &&
      balanceAfter !== undefined &&
      Number(balanceAfter) !== calculatedBalanceAfter
    ) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.INVENTORY_BALANCE_MISMATCH,
      );
    }

    const inventoryTxnId = await createInventoryTransaction(connection, {
      productId,
      orderId,
      transactionType,
      quantityChange,
      balanceAfter: calculatedBalanceAfter,
    });

    await updateProductStock(connection, productId, calculatedBalanceAfter);

    await createStockLevelNotification(
      {
        productId: lockedProduct.product_id,
        productName: lockedProduct.product_name,
        stockQuantity: calculatedBalanceAfter,
        lowStockThreshold: lockedProduct.low_stock_threshold ?? 0,
      },
      connection,
    );

    if (transactionType === 'ADJUSTMENT') {
      await createInventoryAdjustmentNotification(
        {
          productId: lockedProduct.product_id,
          productName: lockedProduct.product_name,
          quantityChange,
        },
        connection,
      );
    }

    await connection.commit();

    return await findInventoryTransactionById(inventoryTxnId);
  } catch (error) {
    await connection.rollback();

    if (error.code === 'ER_NO_REFERENCED_ROW_2') {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        API_MESSAGES.INVENTORY_PRODUCT_NOT_FOUND,
      );
    }

    throw error;
  } finally {
    connection.release();
  }
};

export {
  createNewInventoryTransaction,
  getInventoryTransactionById,
  listInventoryTransactions,
};
