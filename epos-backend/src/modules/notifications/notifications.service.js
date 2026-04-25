import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import ApiError from '../../utils/apiError.js';
import {
  createNotification,
  deleteNotification,
  findAllNotifications,
  findNotificationById,
  findNotificationsByProductId,
  findRecentNotificationByProductAndPattern,
  markAllAsRead,
  markAsRead,
} from './notifications.repository.js';

const DEDUPE_WINDOW_MINUTES = 30;

const ensureNotificationExists = async (notificationId) => {
  const notification = await findNotificationById(notificationId);

  if (!notification) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, API_MESSAGES.NOTIFICATION_NOT_FOUND);
  }

  return notification;
};

const createNotificationEvent = async ({ productId, message }, executor = null) =>
  createNotification({ productId, message }, executor);

const shouldCreateDeduplicatedNotification = async (
  { productId, pattern },
  executor = null,
) => {
  const since = new Date(Date.now() - DEDUPE_WINDOW_MINUTES * 60 * 1000);
  const recentNotification = await findRecentNotificationByProductAndPattern(
    {
      productId,
      messagePattern: pattern,
      since,
    },
    executor,
  );

  return !recentNotification;
};

const createStockLevelNotification = async (
  { productId, productName, stockQuantity, lowStockThreshold },
  executor = null,
) => {
  if (stockQuantity < 0) {
    return null;
  }

  if (stockQuantity === 0) {
    const shouldCreate = await shouldCreateDeduplicatedNotification(
      { productId, pattern: 'Out of stock:%' },
      executor,
    );

    if (!shouldCreate) {
      return null;
    }

    return createNotificationEvent(
      {
        productId,
        message: `Out of stock: Product ${productName} is now out of stock`,
      },
      executor,
    );
  }

  if (stockQuantity <= lowStockThreshold) {
    const shouldCreate = await shouldCreateDeduplicatedNotification(
      { productId, pattern: 'Low stock alert:%' },
      executor,
    );

    if (!shouldCreate) {
      return null;
    }

    return createNotificationEvent(
      {
        productId,
        message: `Low stock alert: Product ${productName} is below threshold (Remaining: ${stockQuantity})`,
      },
      executor,
    );
  }

  return null;
};

const createInventoryAdjustmentNotification = async (
  { productId, productName, quantityChange },
  executor = null,
) =>
  createNotificationEvent(
    {
      productId,
      message: `Stock adjusted for Product ${productName} (${quantityChange > 0 ? '+' : ''}${quantityChange} units)`,
    },
    executor,
  );

const listNotifications = async () => findAllNotifications();

const listUnreadNotifications = async () => findAllNotifications({ unreadOnly: true });

const getNotificationsByProductId = async (productId) =>
  findNotificationsByProductId(productId);

const markNotificationAsRead = async (notificationId) => {
  await ensureNotificationExists(notificationId);
  return markAsRead(notificationId);
};

const markEveryNotificationAsRead = async () => markAllAsRead();

const removeNotification = async (notificationId) => {
  await ensureNotificationExists(notificationId);
  await deleteNotification(notificationId);
};

export {
  createInventoryAdjustmentNotification,
  createNotificationEvent,
  createStockLevelNotification,
  getNotificationsByProductId,
  listNotifications,
  listUnreadNotifications,
  markEveryNotificationAsRead,
  markNotificationAsRead,
  removeNotification,
};
