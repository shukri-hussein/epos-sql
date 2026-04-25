import { Router } from 'express';

import authenticate from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/role.middleware.js';
import validate from '../../middlewares/validate.middleware.js';
import {
  createCustomer,
  deleteCustomer,
  getCustomer,
  getCustomers,
  updateCustomer,
} from './customers.controller.js';
import {
  validateCustomerId,
  validateCustomerPayload,
  validateCustomerQuery,
} from './customers.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN', 'CASHIER'), validate(validateCustomerQuery), getCustomers);
router.get('/:customerId', authorize('ADMIN', 'CASHIER'), validate(validateCustomerId), getCustomer);
router.post('/', authorize('ADMIN'), validate(validateCustomerPayload), createCustomer);
router.put(
  '/:customerId',
  authorize('ADMIN'),
  validate(validateCustomerId),
  validate(validateCustomerPayload),
  updateCustomer,
);
router.delete(
  '/:customerId',
  authorize('ADMIN'),
  validate(validateCustomerId),
  deleteCustomer,
);

export default router;
