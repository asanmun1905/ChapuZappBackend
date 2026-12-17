import type { Request, Response } from 'express';
import { HttpError } from '../citas/citas.service.js';
import { servicioIdParamSchema } from './servicios.schema.js';
import {
  actualizarServicio,
  crearServicio,
  eliminarServicio,
  listarMisServicios,
} from './servicios.service.js';

export async function listarMisServiciosCtrl(req: Request, res: Response) {
  try {
    const usuarioId = Number(req.user!.sub);
    const servicios = await listarMisServicios(usuarioId);
    res.json(servicios);
  } catch (e: any) {
    if (e instanceof HttpError) {
      return res.status(e.status).json({ message: e.message });
    }
    console.error(e);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

export async function crearServicioCtrl(req: Request, res: Response) {
  try {
    const usuarioId = Number(req.user!.sub);
    const servicio = await crearServicio(usuarioId, req.body);
    res.status(201).json(servicio);
  } catch (e: any) {
    if (e instanceof HttpError) {
      return res.status(e.status).json({ message: e.message });
    }
    console.error(e);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

export async function actualizarServicioCtrl(req: Request, res: Response) {
  const parsedParams = servicioIdParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    return res.status(400).json({ errors: parsedParams.error.flatten() });
  }

  try {
    const usuarioId = Number(req.user!.sub);
    const servicio = await actualizarServicio(usuarioId, parsedParams.data.id, req.body);
    res.json(servicio);
  } catch (e: any) {
    if (e instanceof HttpError) {
      return res.status(e.status).json({ message: e.message });
    }
    console.error(e);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

export async function eliminarServicioCtrl(req: Request, res: Response) {
  const parsedParams = servicioIdParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    return res.status(400).json({ errors: parsedParams.error.flatten() });
  }

  try {
    const usuarioId = Number(req.user!.sub);
    await eliminarServicio(usuarioId, parsedParams.data.id);
    res.status(204).send();
  } catch (e: any) {
    if (e instanceof HttpError) {
      return res.status(e.status).json({ message: e.message });
    }
    console.error(e);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}
