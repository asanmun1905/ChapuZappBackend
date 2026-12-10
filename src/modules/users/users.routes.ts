import { Router } from 'express';
import { validate } from '../../middleware/validate.js';
import { updateUserSchema, updateMeSchema } from './users.schema.js';
import {
  listUsersCtrl,
  getUserCtrl,
  updateUserCtrl,
  deleteUserCtrl,
  getMeCtrl,
  updateMeCtrl,
  cambiarFotoCtrl,
} from './users.controller.js';
import { auth } from '../../middleware/auth.js';
import { subirFoto } from '../../middleware/upload.js';

const router = Router();

router.use(auth);

router.get('/me', getMeCtrl);
router.patch('/me', validate(updateMeSchema), updateMeCtrl);
router.put('/me/foto', subirFoto, cambiarFotoCtrl);
router.get('/', listUsersCtrl);
router.get('/:id', getUserCtrl);
router.patch('/:id', validate(updateUserSchema), updateUserCtrl);
router.delete('/:id', deleteUserCtrl);

export default router;