import { Router } from 'express';
import { listarProfesionalesCtrl, obtenerProfesionalCtrl } from './profesionales.controller.js';
import { listarResenasProfesionalCtrl } from '../resenas/resenas.controller.js';

const router = Router();

router.get('/', listarProfesionalesCtrl);
router.get('/:id/resenas', listarResenasProfesionalCtrl);
router.get('/:id', obtenerProfesionalCtrl);

export default router;
