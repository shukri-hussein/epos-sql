import { Router } from 'express';

import authenticate from '../../middlewares/auth.middleware.js';
import createRateLimiter from '../../middlewares/rateLimit.middleware.js';
import validate from '../../middlewares/validate.middleware.js';
import { login, logout, me, register } from './auth.controller.js';
import { validateLoginPayload, validateRegisterPayload } from './auth.validator.js';

const router = Router();
const authRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
});

router.post(
  '/register',
  authRateLimiter,
  validate(validateRegisterPayload),
  register,
);
router.post('/login', authRateLimiter, validate(validateLoginPayload), login);
router.get('/me', authenticate, me);
router.post('/logout', authenticate, logout);

export default router;
