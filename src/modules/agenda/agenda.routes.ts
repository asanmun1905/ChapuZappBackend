import { Router } from 'express';
import { auth, requireRole } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { bloquearDiaSchema, cambiarEstadoSchema, horarioSchema } from './agenda.schema.js';
import {
  agendaCtrl,
  cambiarEstadoCtrl,
  horarioCtrl,
  guardarHorarioCtrl,
  diasBloqueadosCtrl,
  bloquearDiaCtrl,
  desbloquearDiaCtrl,
} from './agenda.controller.js';

const router = Router();

// Todas las rutas exigen sesión (401) y rol profesional (403)
router.use(auth, requireRole('PROFESIONAL'));

router.get('/agenda', agendaCtrl);
router.patch('/agenda/citas/:id/estado', validate(cambiarEstadoSchema), cambiarEstadoCtrl);
router.get('/horario', horarioCtrl);
router.put('/horario', validate(horarioSchema), guardarHorarioCtrl);
router.get('/dias-bloqueados', diasBloqueadosCtrl);
router.post('/dias-bloqueados', validate(bloquearDiaSchema), bloquearDiaCtrl);
router.delete('/dias-bloqueados/:fecha', desbloquearDiaCtrl);

export default router;