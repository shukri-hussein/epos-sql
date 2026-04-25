import { Router } from 'express';

import authenticate from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import validate from '../../middlewares/validate.middleware.js';
import {
  createInventoryTransaction,
  getInventoryTransaction,
  getInventoryTransactions,
} from './inventory-transactions.controller.js';
import {
  validateInventoryTransactionPayload,
  validateInventoryTransactionQuery,
  validateInventoryTxnId,
} from './inventory-transactions.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN'), validate(validateInventoryTransactionQuery), getInventoryTransactions);
router.get('/:inventoryTxnId', authorize('ADMIN'), validate(validateInventoryTxnId), getInventoryTransaction);
router.post(
  '/',
  authorize('ADMIN'),
  validate(validateInventoryTransactionPayload),
  createInventoryTransaction,
);

export default router;
