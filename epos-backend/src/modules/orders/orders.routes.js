import { Router } from 'express';

import authenticate from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import validate from '../../middlewares/validate.middleware.js';
import {
  checkout,
  createOrder,
  deleteOrder,
  getOrder,
  getOrders,
  updateOrder,
} from './orders.controller.js';
import {
  validateCheckoutPayload,
  validateOrderId,
  validateOrderPayload,
  validateOrderQuery,
} from './orders.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'CASHIER'), validate(validateOrderQuery), getOrders);
router.get('/:orderId', authorize('ADMIN', 'CASHIER'), validate(validateOrderId), getOrder);
router.post(
  '/checkout',
  authorize('ADMIN', 'CASHIER'),
  validate(validateCheckoutPayload),
  checkout,
);
router.post('/', authorize('ADMIN', 'CASHIER'), validate(validateOrderPayload), createOrder);
router.put(
  '/:orderId',
  authorize('ADMIN'),
  validate(validateOrderId),
  validate(validateOrderPayload),
  updateOrder,
);
router.delete('/:orderId', authorize('ADMIN'), validate(validateOrderId), deleteOrder);

export default router;
