import pool from '../../config/db.js';

const orderSelect = `
  SELECT
    o.order_id,
    o.order_number,
    o.customer_id,
    c.full_name AS customer_name,
    o.cashier_id,
    u.full_name AS cashier_name,
    o.payment_method,
    o.total_amount,
    o.created_at
  FROM orders o
  LEFT JOIN customers c ON c.customer_id = o.customer_id
  INNER JOIN users u ON u.user_id = o.cashier_id
`;

const buildOrderFilters = ({
  cashierId,
  customerId,
  paymentMethod,
  dateFrom,
  dateTo,
}) => {
  const conditions = [];
  const values = [];

  if (cashierId !== null) {
    conditions.push('o.cashier_id = ?');
    values.push(cashierId);
  }

  if (customerId !== null) {
    conditions.push('o.customer_id = ?');
    values.push(customerId);
  }

  if (paymentMethod) {
    conditions.push('o.payment_method = ?');
    values.push(paymentMethod);
  }

  if (dateFrom) {
    conditions.push('DATE(o.created_at) >= ?');
    values.push(dateFrom);
  }

  if (dateTo) {
    conditions.push('DATE(o.created_at) <= ?');
    values.push(dateTo);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    values,
  };
};

const findAllOrders = async (filters = {}) => {
  const { whereClause, values } = buildOrderFilters(filters);

  const [rows] = await pool.query(
    `
      ${orderSelect}
      ${whereClause}
      ORDER BY o.created_at DESC, o.order_id DESC
    `,
    values,
  );

  return rows;
};

const findOrderById = async (orderId) => {
  const [rows] = await pool.query(
    `
      ${orderSelect}
      WHERE o.order_id = ?
      LIMIT 1
    `,
    [orderId],
  );

  return rows[0] || null;
};

const findOrderByOrderNumber = async (orderNumber) => {
  const [rows] = await pool.query(
    `
      ${orderSelect}
      WHERE o.order_number = ?
      LIMIT 1
    `,
    [orderNumber],
  );

  return rows[0] || null;
};

const findOrdersByCashierId = async (cashierId) =>
  findAllOrders({
    cashierId,
    customerId: null,
    paymentMethod: null,
    dateFrom: null,
    dateTo: null,
  });

const findOrdersByCustomerId = async (customerId) =>
  findAllOrders({
    cashierId: null,
    customerId,
    paymentMethod: null,
    dateFrom: null,
    dateTo: null,
  });

const findCustomerById = async (customerId) => {
  const [rows] = await pool.query(
    `
      SELECT customer_id, full_name, phone, email, created_at
      FROM customers
      WHERE customer_id = ?
      LIMIT 1
    `,
    [customerId],
  );

  return rows[0] || null;
};

const findCashierById = async (cashierId) => {
  const [rows] = await pool.query(
    `
      SELECT u.user_id, u.role_id, r.role_name, u.full_name, u.email, u.is_active
      FROM users u
      INNER JOIN roles r ON r.role_id = u.role_id
      WHERE u.user_id = ?
      LIMIT 1
    `,
    [cashierId],
  );

  return rows[0] || null;
};

const createOrder = async ({
  orderNumber,
  customerId,
  cashierId,
  paymentMethod,
  totalAmount,
}) => {
  const [result] = await pool.query(
    `
      INSERT INTO orders (
        order_number,
        customer_id,
        cashier_id,
        payment_method,
        total_amount
      )
      VALUES (?, ?, ?, ?, ?)
    `,
    [orderNumber, customerId, cashierId, paymentMethod, totalAmount],
  );

  return findOrderById(result.insertId);
};

const beginOrderTransaction = async () => {
  const connection = await pool.getConnection();
  await connection.beginTransaction();
  return connection;
};

const findCustomerByIdTx = async (connection, customerId) => {
  const [rows] = await connection.query(
    `
      SELECT customer_id, full_name, phone, email, created_at
      FROM customers
      WHERE customer_id = ?
      LIMIT 1
    `,
    [customerId],
  );

  return rows[0] || null;
};

const findCashierByIdTx = async (connection, cashierId) => {
  const [rows] = await connection.query(
    `
      SELECT u.user_id, u.role_id, r.role_name, u.full_name, u.email, u.is_active
      FROM users u
      INNER JOIN roles r ON r.role_id = u.role_id
      WHERE u.user_id = ?
      LIMIT 1
    `,
    [cashierId],
  );

  return rows[0] || null;
};

const findProductsByIdsForUpdate = async (connection, productIds) => {
  const placeholders = productIds.map(() => '?').join(', ');
  const [rows] = await connection.query(
    `
      SELECT
        product_id,
        category_id,
        product_name,
        sku,
        qr_code,
        unit_price,
        stock_quantity,
        low_stock_threshold,
        is_active
      FROM products
      WHERE product_id IN (${placeholders})
      FOR UPDATE
    `,
    productIds,
  );

  return rows;
};

const createOrderTx = async (
  connection,
  { orderNumber, customerId, cashierId, paymentMethod, totalAmount },
) => {
  const [result] = await connection.query(
    `
      INSERT INTO orders (
        order_number,
        customer_id,
        cashier_id,
        payment_method,
        total_amount
      )
      VALUES (?, ?, ?, ?, ?)
    `,
    [orderNumber, customerId, cashierId, paymentMethod, totalAmount],
  );

  return result.insertId;
};

const createOrderItemTx = async (
  connection,
  { orderId, productId, quantity, unitPrice, lineTotal },
) => {
  const [result] = await connection.query(
    `
      INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
      VALUES (?, ?, ?, ?, ?)
    `,
    [orderId, productId, quantity, unitPrice, lineTotal],
  );

  return result.insertId;
};

const updateProductStockTx = async (connection, productId, stockQuantity) => {
  await connection.query(
    `
      UPDATE products
      SET stock_quantity = ?
      WHERE product_id = ?
    `,
    [stockQuantity, productId],
  );
};

const createInventoryTransactionTx = async (
  connection,
  { productId, orderId, quantityChange, balanceAfter },
) => {
  await connection.query(
    `
      INSERT INTO inventory_transactions (
        product_id,
        order_id,
        transaction_type,
        quantity_change,
        balance_after
      )
      VALUES (?, ?, 'SALE', ?, ?)
    `,
    [productId, orderId, quantityChange, balanceAfter],
  );
};

const updateOrder = async (
  orderId,
  { orderNumber, customerId, cashierId, paymentMethod, totalAmount },
) => {
  await pool.query(
    `
      UPDATE orders
      SET
        order_number = ?,
        customer_id = ?,
        cashier_id = ?,
        payment_method = ?,
        total_amount = ?
      WHERE order_id = ?
    `,
    [orderNumber, customerId, cashierId, paymentMethod, totalAmount, orderId],
  );

  return findOrderById(orderId);
};

const deleteOrder = async (orderId) => {
  const [result] = await pool.query(
    `
      DELETE FROM orders
      WHERE order_id = ?
    `,
    [orderId],
  );

  return result.affectedRows > 0;
};

export {
  beginOrderTransaction,
  createOrder,
  createOrderItemTx,
  createInventoryTransactionTx,
  createOrderTx,
  deleteOrder,
  findAllOrders,
  findCashierById,
  findCashierByIdTx,
  findCustomerById,
  findCustomerByIdTx,
  findOrderById,
  findOrderByOrderNumber,
  findOrdersByCashierId,
  findOrdersByCustomerId,
  findProductsByIdsForUpdate,
  updateOrder,
  updateProductStockTx,
};
