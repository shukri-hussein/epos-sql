import { Router } from 'express';

import authenticate from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import validate from '../../middlewares/validate.middleware.js';
import {
  createProduct,
  deleteProduct,
  getProduct,
  getProducts,
  updateProduct,
  updateProductStatus,
} from './products.controller.js';
import {
  validateProductId,
  validateProductPayload,
  validateProductQuery,
  validateProductStatusPayload,
} from './products.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'CASHIER'), validate(validateProductQuery), getProducts);
router.get('/:productId', authorize('ADMIN', 'CASHIER'), validate(validateProductId), getProduct);
router.post('/', authorize('ADMIN'), validate(validateProductPayload), createProduct);
router.put(
  '/:productId',
  authorize('ADMIN'),
  validate(validateProductId),
  validate(validateProductPayload),
  updateProduct,
);
router.patch(
  '/:productId/status',
  authorize('ADMIN'),
  validate(validateProductId),
  validate(validateProductStatusPayload),
  updateProductStatus,
);
router.delete(
  '/:productId',
  authorize('ADMIN'),
  validate(validateProductId),
  deleteProduct,
);

export default router;
