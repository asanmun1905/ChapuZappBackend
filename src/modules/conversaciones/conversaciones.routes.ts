import { Router } from 'express';
import { auth } from '../../middleware/auth.js';
import { validate } from '../../middleware/validate.js';
import { abrirConversacionSchema, enviarMensajeSchema } from './conversaciones.schema.js';
import {
  listarConversacionesCtrl,
  abrirConversacionCtrl,
  listarMensajesCtrl,
  enviarMensajeCtrl,
  marcarLeidosCtrl,
} from './conversaciones.controller.js';

const router = Router();

router.use(auth);

router.get('/', listarConversacionesCtrl);
router.post('/', validate(abrirConversacionSchema), abrirConversacionCtrl);
router.get('/:id/mensajes', listarMensajesCtrl);
router.post('/:id/mensajes', validate(enviarMensajeSchema), enviarMensajeCtrl);
router.patch('/:id/leidos', marcarLeidosCtrl);

export default router;