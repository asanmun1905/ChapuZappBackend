import type { Request, Response } from 'express';
import { HttpError } from '../citas/citas.service.js';
import { idParamSchema, mensajesQuerySchema } from './conversaciones.schema.js';
import {
  listarConversaciones,
  abrirConversacion,
  listarMensajes,
  enviarMensaje,
  marcarLeidos,
} from './conversaciones.service.js';

function responderError(res: Response, e: unknown) {
  if (e instanceof HttpError) {
    return res.status(e.status).json({ message: e.message });
  }
  console.error(e);
  res.status(500).json({ message: 'Error interno del servidor' });
}

export async function listarConversacionesCtrl(req: Request, res: Response) {
  try {
    const conversaciones = await listarConversaciones(req.user!.sub);
    res.json(conversaciones);
  } catch (e) {
    responderError(res, e);
  }
}

export async function abrirConversacionCtrl(req: Request, res: Response) {
  try {
    const conversacion = await abrirConversacion(req.user!.sub, req.body.interlocutorId);
    res.json(conversacion);
  } catch (e) {
    responderError(res, e);
  }
}

export async function listarMensajesCtrl(req: Request, res: Response) {
  const params = idParamSchema.safeParse(req.params);
  const query = mensajesQuerySchema.safeParse(req.query);
  if (!params.success) return res.status(400).json({ errors: params.error.flatten() });
  if (!query.success) return res.status(400).json({ errors: query.error.flatten() });

  try {
    const mensajes = await listarMensajes(req.user!.sub, params.data.id, query.data);
    res.json(mensajes);
  } catch (e) {
    responderError(res, e);
  }
}

export async function enviarMensajeCtrl(req: Request, res: Response) {
  const params = idParamSchema.safeParse(req.params);
  if (!params.success) return res.status(400).json({ errors: params.error.flatten() });

  try {
    const mensaje = await enviarMensaje(req.user!.sub, params.data.id, req.body.texto);
    res.status(201).json(mensaje);
  } catch (e) {
    responderError(res, e);
  }
}

export async function marcarLeidosCtrl(req: Request, res: Response) {
  const params = idParamSchema.safeParse(req.params);
  if (!params.success) return res.status(400).json({ errors: params.error.flatten() });

  try {
    await marcarLeidos(req.user!.sub, params.data.id);
    res.status(204).send();
  } catch (e) {
    responderError(res, e);
  }
}