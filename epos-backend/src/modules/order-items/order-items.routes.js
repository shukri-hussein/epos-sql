import { Router } from 'express';

import authenticate from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import validate from '../../middlewares/validate.middleware.js';
import {
  createOrderItem,
  deleteOrderItem,
  getOrderItem,
  getOrderItems,
  updateOrderItem,
} from './order-items.controller.js';
import {
  validateOrderItemId,
  validateOrderItemPayload,
  validateOrderItemQuery,
} from './order-items.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'CASHIER'), validate(validateOrderItemQuery), getOrderItems);
router.get('/:orderItemId', authorize('ADMIN', 'CASHIER'), validate(validateOrderItemId), getOrderItem);
router.post('/', authorize('ADMIN', 'CASHIER'), validate(validateOrderItemPayload), createOrderItem);
router.put(
  '/:orderItemId',
  authorize('ADMIN'),
  validate(validateOrderItemId),
  validate(validateOrderItemPayload),
  updateOrderItem,
);
router.delete(
  '/:orderItemId',
  authorize('ADMIN'),
  validate(validateOrderItemId),
  deleteOrderItem,
);

export default router;
