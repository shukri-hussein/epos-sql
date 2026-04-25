import { API_MESSAGES, HTTP_STATUS } from '../../config/constants.js';
import asyncHandler from '../../utils/asyncHandler.js';
import sendResponse from '../../utils/apiResponse.js';
import {
  getNotificationsByProductId,
  listNotifications,
  listUnreadNotifications,
  markEveryNotificationAsRead,
  markNotificationAsRead,
  removeNotification,
} from './notifications.service.js';

const getNotifications = asyncHandler(async (_request, response) => {
  const notifications = await listNotifications();

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.NOTIFICATIONS_FETCHED,
    data: notifications,
  });
});

const getUnreadNotifications = asyncHandler(async (_request, response) => {
  const notifications = await listUnreadNotifications();

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.UNREAD_NOTIFICATIONS_FETCHED,
    data: notifications,
  });
});

const getNotificationsByProduct = asyncHandler(async (request, response) => {
  const notifications = await getNotificationsByProductId(
    Number(request.params.productId),
  );

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.NOTIFICATIONS_FETCHED,
    data: notifications,
  });
});

const markNotificationRead = asyncHandler(async (request, response) => {
  const notification = await markNotificationAsRead(
    Number(request.params.notificationId),
  );

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.NOTIFICATION_MARKED_AS_READ,
    data: notification,
  });
});

const markAllNotificationsRead = asyncHandler(async (_request, response) => {
  await markEveryNotificationAsRead();

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.NOTIFICATIONS_MARKED_AS_READ,
  });
});

const deleteNotification = asyncHandler(async (request, response) => {
  await removeNotification(Number(request.params.notificationId));

  return sendResponse(response, {
    statusCode: HTTP_STATUS.OK,
    message: API_MESSAGES.NOTIFICATION_DELETED,
  });
});

export {
  deleteNotification,
  getNotifications,
  getNotificationsByProduct,
  getUnreadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
};
