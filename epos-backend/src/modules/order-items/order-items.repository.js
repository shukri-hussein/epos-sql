import pool from '../../config/db.js';

const orderItemSelect = `
  SELECT
    oi.order_item_id,
    oi.order_id,
    oi.product_id,
    p.product_name,
    p.sku,
    oi.quantity,
    oi.unit_price,
    oi.line_total,
    oi.created_at
  FROM order_items oi
  INNER JOIN products p ON p.product_id = oi.product_id
`;

const buildOrderItemFilters = ({ orderId, productId }) => {
  const conditions = [];
  const values = [];

  if (orderId !== null) {
    conditions.push('oi.order_id = ?');
    values.push(orderId);
  }

  if (productId !== null) {
    conditions.push('oi.product_id = ?');
    values.push(productId);
  }

  return {
    whereClause: conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '',
    values,
  };
};

const findAllOrderItems = async (filters = {}) => {
  const { whereClause, values } = buildOrderItemFilters(filters);

  const [rows] = await pool.query(
    `
      ${orderItemSelect}
      ${whereClause}
      ORDER BY oi.order_item_id DESC
    `,
    values,
  );

  return rows;
};

const findOrderItemById = async (orderItemId) => {
  const [rows] = await pool.query(
    `
      ${orderItemSelect}
      WHERE oi.order_item_id = ?
      LIMIT 1
    `,
    [orderItemId],
  );

  return rows[0] || null;
};

const findOrderItemsByOrderId = async (orderId) =>
  findAllOrderItems({ orderId, productId: null });

const findOrderItemsByProductId = async (productId) =>
  findAllOrderItems({ orderId: null, productId });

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

const findProductById = async (productId) => {
  const [rows] = await pool.query(
    `
      SELECT product_id, category_id, product_name, sku, unit_price, stock_quantity, is_active
      FROM products
      WHERE product_id = ?
      LIMIT 1
    `,
    [productId],
  );

  return rows[0] || null;
};

const createOrderItem = async ({
  orderId,
  productId,
  quantity,
  unitPrice,
  lineTotal,
}) => {
  const [result] = await pool.query(
    `
      INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
      VALUES (?, ?, ?, ?, ?)
    `,
    [orderId, productId, quantity, unitPrice, lineTotal],
  );

  return findOrderItemById(result.insertId);
};

const updateOrderItem = async (
  orderItemId,
  { orderId, productId, quantity, unitPrice, lineTotal },
) => {
  await pool.query(
    `
      UPDATE order_items
      SET order_id = ?, product_id = ?, quantity = ?, unit_price = ?, line_total = ?
      WHERE order_item_id = ?
    `,
    [orderId, productId, quantity, unitPrice, lineTotal, orderItemId],
  );

  return findOrderItemById(orderItemId);
};

const deleteOrderItem = async (orderItemId) => {
  const [result] = await pool.query(
    `
      DELETE FROM order_items
      WHERE order_item_id = ?
    `,
    [orderItemId],
  );

  return result.affectedRows > 0;
};

export {
  createOrderItem,
  deleteOrderItem,
  findAllOrderItems,
  findOrderById,
  findOrderItemById,
  findOrderItemsByOrderId,
  findOrderItemsByProductId,
  findProductById,
  updateOrderItem,
};
