import { Router } from 'express';

import validate from '../../middlewares/validate.middleware.js';
import {
  createRole,
  deleteRole,
  getRole,
  getRoles,
  updateRole,
} from './roles.controller.js';
import { validateRoleId, validateRolePayload } from './roles.validator.js';

const router = Router();

router.get('/', getRoles);
router.get('/:roleId', validate(validateRoleId), getRole);
router.post('/', validate(validateRolePayload), createRole);
router.put(
  '/:roleId',
  validate(validateRoleId),
  validate(validateRolePayload),
  updateRole,
);
router.delete('/:roleId', validate(validateRoleId), deleteRole);

export default router;
