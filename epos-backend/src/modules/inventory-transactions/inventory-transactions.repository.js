import pool from '../../config/db.js';

const inventoryTransactionSelect = `
  SELECT
    it.inventory_txn_id,
    it.product_id,
    p.product_name,
    p.sku,
    it.order_id,
    o.order_number,
    it.transaction_type,
    it.quantity_change,
    it.balance_after,
    it.created_at
  FROM inventory_transactions it
  INNER JOIN products p ON p.product_id = it.product_id
  LEFT JOIN orders o ON o.order_id = it.order_id
`;

const buildInventoryFilters = ({
  productId,
  orderId,
  transactionType,
  dateFrom,
  dateTo,
}) => {
  const conditions = [];
  const values = [];

  if (productId !== null) {
    conditions.push('it.product_id = ?');
    values.push(productId);
  }

  if (orderId !== null) {
    conditions.push('it.order_id = ?');
    values.push(orderId);
  }

  if (transactionType) {
    conditions.push('it.transaction_type = ?');
    values.push(transactionType);
  }

  if (dateFrom) {
    conditions.push('DATE(it.created_at) >= ?');
    values.push(dateFrom);
  }

  if (dateTo) {
    conditions.push('DATE(it.created_at) <= ?');
    values.push(dateTo);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    values,
  };
};

const findAllInventoryTransactions = async (filters = {}) => {
  const { whereClause, values } = buildInventoryFilters(filters);

  const [rows] = await pool.query(
    `
      ${inventoryTransactionSelect}
      ${whereClause}
      ORDER BY it.created_at DESC, it.inventory_txn_id DESC
    `,
    values,
  );

  return rows;
};

const findInventoryTransactionById = async (inventoryTxnId) => {
  const [rows] = await pool.query(
    `
      ${inventoryTransactionSelect}
      WHERE it.inventory_txn_id = ?
      LIMIT 1
    `,
    [inventoryTxnId],
  );

  return rows[0] || null;
};

const findProductById = async (productId) => {
  const [rows] = await pool.query(
    `
      SELECT product_id, product_name, sku, stock_quantity, is_active
      FROM products
      WHERE product_id = ?
      LIMIT 1
    `,
    [productId],
  );

  return rows[0] || null;
};

const findOrderById = async (orderId) => {
  const [rows] = await pool.query(
    `
      SELECT order_id, order_number, cashier_id, customer_id, payment_method, total_amount
      FROM orders
      WHERE order_id = ?
      LIMIT 1
    `,
    [orderId],
  );

  return rows[0] || null;
};

const findProductByIdForUpdate = async (connection, productId) => {
  const [rows] = await connection.query(
    `
      SELECT product_id, product_name, sku, stock_quantity, is_active
      FROM products
      WHERE product_id = ?
      LIMIT 1
      FOR UPDATE
    `,
    [productId],
  );

  return rows[0] || null;
};

const updateProductStock = async (connection, productId, stockQuantity) => {
  await connection.query(
    `
      UPDATE products
      SET stock_quantity = ?
      WHERE product_id = ?
    `,
    [stockQuantity, productId],
  );
};

const createInventoryTransaction = async (
  connection,
  { productId, orderId, transactionType, quantityChange, balanceAfter },
) => {
  const [result] = await connection.query(
    `
      INSERT INTO inventory_transactions (
        product_id,
        order_id,
        transaction_type,
        quantity_change,
        balance_after
      )
      VALUES (?, ?, ?, ?, ?)
    `,
    [productId, orderId, transactionType, quantityChange, balanceAfter],
  );

  return result.insertId;
};

const beginInventoryTransaction = async () => {
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  return connection;
};

export {
  beginInventoryTransaction,
  createInventoryTransaction,
  findAllInventoryTransactions,
  findInventoryTransactionById,
  findOrderById,
  findProductById,
  findProductByIdForUpdate,
  updateProductStock,
};
