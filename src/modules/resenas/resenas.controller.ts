import type { Request, Response } from 'express';
import { HttpError } from '../citas/citas.service.js';
import {
  citaIdParamSchema,
  listarResenasQuerySchema,
  profesionalIdParamSchema,
} from './resenas.schema.js';
import { crearResena, listarResenasPorProfesional } from './resenas.service.js';

export async function crearResenaCtrl(req: Request, res: Response) {
  const parsedParams = citaIdParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    return res.status(400).json({ errors: parsedParams.error.flatten() });
  }

  try {
    const clienteId = Number(req.user!.sub);
    const resena = await crearResena(parsedParams.data.citaId, clienteId, req.body);
    res.status(201).json(resena);
  } catch (e: any) {
    if (e instanceof HttpError) {
      return res.status(e.status).json({ message: e.message });
    }
    console.error(e);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}

export async function listarResenasProfesionalCtrl(req: Request, res: Response) {
  const parsedParams = profesionalIdParamSchema.safeParse(req.params);
  if (!parsedParams.success) {
    return res.status(400).json({ errors: parsedParams.error.flatten() });
  }

  const parsedQuery = listarResenasQuerySchema.safeParse(req.query);
  if (!parsedQuery.success) {
    return res.status(400).json({ errors: parsedQuery.error.flatten() });
  }

  try {
    const result = await listarResenasPorProfesional(parsedParams.data.id, parsedQuery.data);
    res.json(result);
  } catch (e: any) {
    if (e instanceof HttpError) {
      return res.status(e.status).json({ message: e.message });
    }
    console.error(e);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
}
