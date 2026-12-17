import { Router } from 'express';
import { auth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { actualizarServicioSchema, crearServicioSchema } from './servicios.schema.js';
import {
  actualizarServicioCtrl,
  crearServicioCtrl,
  eliminarServicioCtrl,
  listarMisServiciosCtrl,
} from './servicios.controller.js';

const router = Router();

// Todas las rutas exigen sesión (401) y rol profesional (403)
router.use(auth, requireRole('PROFESIONAL'));

router.get('/', listarMisServiciosCtrl);
router.post('/', validate(crearServicioSchema), crearServicioCtrl);
router.patch('/:id', validate(actualizarServicioSchema), actualizarServicioCtrl);
router.delete('/:id', eliminarServicioCtrl);

export default router;
