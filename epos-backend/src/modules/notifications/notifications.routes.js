import { Router } from 'express';

import authenticate from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import validate from '../../middlewares/validate.middleware.js';
import {
  deleteNotification,
  getNotifications,
  getNotificationsByProduct,
  getUnreadNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from './notifications.controller.js';
import {
  validateNotificationId,
  validateProductId,
} from './notifications.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'CASHIER'), getNotifications);
router.get('/unread', authorize('ADMIN', 'CASHIER'), getUnreadNotifications);
router.get(
  '/product/:productId',
  authorize('ADMIN', 'CASHIER'),
  validate(validateProductId),
  getNotificationsByProduct,
);
router.patch(
  '/:notificationId/read',
  authorize('ADMIN', 'CASHIER'),
  validate(validateNotificationId),
  markNotificationRead,
);
router.patch('/read-all', authorize('ADMIN', 'CASHIER'), markAllNotificationsRead);
router.delete(
  '/:notificationId',
  authorize('ADMIN'),
  validate(validateNotificationId),
  deleteNotification,
);

export default router;
