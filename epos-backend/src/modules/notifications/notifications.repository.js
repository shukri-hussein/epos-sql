import pool from '../../config/db.js';

const resolveExecutor = (executor) => executor || pool;

const notificationSelect = `
  SELECT
    n.notification_id,
    n.product_id,
    p.product_name,
    p.sku,
    n.message,
    n.is_read,
    n.created_at
  FROM notifications n
  INNER JOIN products p ON p.product_id = n.product_id
`;

const findAllNotifications = async ({ unreadOnly = false } = {}) => {
  const [rows] = await pool.query(
    `
      ${notificationSelect}
      ${unreadOnly ? 'WHERE n.is_read = FALSE' : ''}
      ORDER BY n.created_at DESC, n.notification_id DESC
    `,
  );

  return rows;
};

const findNotificationById = async (notificationId) => {
  const [rows] = await pool.query(
    `
      ${notificationSelect}
      WHERE n.notification_id = ?
      LIMIT 1
    `,
    [notificationId],
  );

  return rows[0] || null;
};

const findNotificationsByProductId = async (productId) => {
  const [rows] = await pool.query(
    `
      ${notificationSelect}
      WHERE n.product_id = ?
      ORDER BY n.created_at DESC, n.notification_id DESC
    `,
    [productId],
  );

  return rows;
};

const createNotification = async ({ productId, message }, executor = null) => {
  const db = resolveExecutor(executor);
  const [result] = await db.query(
    `
      INSERT INTO notifications (product_id, message)
      VALUES (?, ?)
    `,
    [productId, message],
  );

  return result.insertId;
};

const markAsRead = async (notificationId) => {
  await pool.query(
    `
      UPDATE notifications
      SET is_read = TRUE
      WHERE notification_id = ?
    `,
    [notificationId],
  );

  return findNotificationById(notificationId);
};

const markAllAsRead = async () => {
  const [result] = await pool.query(
    `
      UPDATE notifications
      SET is_read = TRUE
      WHERE is_read = FALSE
    `,
  );

  return result.affectedRows;
};

const deleteNotification = async (notificationId) => {
  const [result] = await pool.query(
    `
      DELETE FROM notifications
      WHERE notification_id = ?
    `,
    [notificationId],
  );

  return result.affectedRows > 0;
};

const findRecentNotificationByProductAndPattern = async (
  { productId, messagePattern, since },
  executor = null,
) => {
  const db = resolveExecutor(executor);
  const [rows] = await db.query(
    `
      SELECT notification_id, product_id, message, is_read, created_at
      FROM notifications
      WHERE product_id = ?
        AND message LIKE ?
        AND created_at >= ?
      ORDER BY created_at DESC
      LIMIT 1
    `,
    [productId, messagePattern, since],
  );

  return rows[0] || null;
};

export {
  createNotification,
  deleteNotification,
  findAllNotifications,
  findNotificationById,
  findNotificationsByProductId,
  findRecentNotificationByProductAndPattern,
  markAllAsRead,
  markAsRead,
};
