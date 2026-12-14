import type { Request, Response } from 'express';
import { agendaQuerySchema, fechaParamSchema } from './agenda.schema.js';
import { idParamSchema } from '../citas/citas.schema.js';
import { HttpError } from '../citas/citas.service.js';
import * as agenda from './agenda.service.js';

// Traduce un error a respuesta HTTP
function responderError(res: Response, e: unknown) {
  if (e instanceof HttpError) {
    return res.status(e.status).json({ message: e.message });
  }
  console.error(e);
  res.status(500).json({ message: 'Error interno del servidor' });
}

export async function agendaCtrl(req: Request, res: Response) {
  const parsed = agendaQuerySchema.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten() });
  }

  try {
    res.json(await agenda.obtenerAgenda(req.user!.sub, parsed.data));
  } catch (e) {
    responderError(res, e);
  }
}

export async function cambiarEstadoCtrl(req: Request, res: Response) {
  const parsed = idParamSchema.safeParse(req.params);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten() });
  }

  try {
    res.json(await agenda.cambiarEstado(req.user!.sub, parsed.data.id, req.body));
  } catch (e) {
    responderError(res, e);
  }
}

export async function horarioCtrl(req: Request, res: Response) {
  try {
    res.json(await agenda.obtenerHorario(req.user!.sub));
  } catch (e) {
    responderError(res, e);
  }
}

export async function guardarHorarioCtrl(req: Request, res: Response) {
  try {
    res.json(await agenda.guardarHorario(req.user!.sub, req.body));
  } catch (e) {
    responderError(res, e);
  }
}

export async function diasBloqueadosCtrl(req: Request, res: Response) {
  try {
    res.json(await agenda.listarDiasBloqueados(req.user!.sub));
  } catch (e) {
    responderError(res, e);
  }
}

export async function bloquearDiaCtrl(req: Request, res: Response) {
  try {
    res.status(201).json(await agenda.bloquearDia(req.user!.sub, req.body));
  } catch (e) {
    responderError(res, e);
  }
}

export async function desbloquearDiaCtrl(req: Request, res: Response) {
  const parsed = fechaParamSchema.safeParse(req.params);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten() });
  }

  try {
    await agenda.desbloquearDia(req.user!.sub, parsed.data.fecha);
    res.status(204).send();
  } catch (e) {
    responderError(res, e);
  }
}