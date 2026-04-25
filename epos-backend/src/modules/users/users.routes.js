import { Router } from 'express';

import authenticate from '../../middlewares/auth.middleware.js';
import createRateLimiter from '../../middlewares/rateLimit.middleware.js';
import { authorize, authorizeSelfOrAdmin } from '../../middlewares/role.middleware.js';
import validate from '../../middlewares/validate.middleware.js';
import {
  createUser,
  deleteUser,
  getMe,
  getUser,
  getUsers,
  updateUser,
  updateUserPassword,
  updateUserStatus,
} from './users.controller.js';
import {
  validateCreateUserPayload,
  validateUpdateUserPayload,
  validateUserId,
  validateUserPasswordPayload,
  validateUserStatusPayload,
} from './users.validator.js';

const router = Router();
const sensitiveWriteLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 20,
});

router.use(authenticate);

router.get('/me', getMe);
router.get('/', authorize('ADMIN'), getUsers);
router.get('/:userId', validate(validateUserId), authorizeSelfOrAdmin(), getUser);
router.post(
  '/',
  authorize('ADMIN'),
  sensitiveWriteLimiter,
  validate(validateCreateUserPayload),
  createUser,
);
router.put(
  '/:userId',
  authorize('ADMIN'),
  validate(validateUserId),
  validate(validateUpdateUserPayload),
  updateUser,
);
router.patch(
  '/:userId/status',
  authorize('ADMIN'),
  validate(validateUserId),
  validate(validateUserStatusPayload),
  updateUserStatus,
);
router.patch(
  '/:userId/password',
  sensitiveWriteLimiter,
  validate(validateUserId),
  validate(validateUserPasswordPayload),
  authorizeSelfOrAdmin(),
  updateUserPassword,
);
router.delete('/:userId', authorize('ADMIN'), validate(validateUserId), deleteUser);

export default router;
