import { Router } from 'express';

import authenticate from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import validate from '../../middlewares/validate.middleware.js';
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategory,
  updateCategory,
} from './categories.controller.js';
import {
  validateCategoryId,
  validateCategoryPayload,
} from './categories.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', getCategories);
router.get('/:categoryId', validate(validateCategoryId), getCategory);
router.post('/', authorize('ADMIN'), validate(validateCategoryPayload), createCategory);
router.put(
  '/:categoryId',
  authorize('ADMIN'),
  validate(validateCategoryId),
  validate(validateCategoryPayload),
  updateCategory,
);
router.delete(
  '/:categoryId',
  authorize('ADMIN'),
  validate(validateCategoryId),
  deleteCategory,
);

export default router;
