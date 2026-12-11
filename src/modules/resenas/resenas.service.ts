import { EstadoCita } from '@prisma/client';
import { prisma } from '../../config/db.js';
import { HttpError } from '../citas/citas.service.js';
import type { CrearResenaInput, ListarResenasQuery } from './resenas.schema.js';

export async function crearResena(
  citaId: number,
  clienteId: number,
  { puntuacion, comentario }: CrearResenaInput,
) {
  return prisma.$transaction(async (tx) => {
    const cita = await tx.cita.findUnique({
      where: { idCita: citaId },
      select: {
        idCita: true,
        clienteId: true,
        profesionalId: true,
        estado: true,
        resena: {
          select: { idResena: true },
        },
      },
    });

    if (!cita) {
      throw new HttpError(404, 'Cita no encontrada');
    }

    if (cita.clienteId !== clienteId) {
      throw new HttpError(403, 'Solo el cliente de la cita puede reseñarla');
    }

    if (cita.estado !== EstadoCita.COMPLETADA) {
      throw new HttpError(409, 'Solo se puede reseñar una cita completada');
    }

    if (cita.resena) {
      throw new HttpError(409, 'Esta cita ya tiene una reseña');
    }

    const resena = await tx.resena.create({
      data: {
        citaId,
        clienteId,
        profesionalId: cita.profesionalId,
        puntuacion,
        comentario: comentario && comentario.length > 0 ? comentario : null,
      },
      select: {
        idResena: true,
        citaId: true,
        clienteId: true,
        profesionalId: true,
        puntuacion: true,
        comentario: true,
        creadoEn: true,
      },
    });

    const { _avg } = await tx.resena.aggregate({
      where: { profesionalId: cita.profesionalId },
      _avg: { puntuacion: true },
    });

    await tx.profesional.update({
      where: { idProfesional: cita.profesionalId },
      data: {
        valoracionMedia: Number((_avg.puntuacion ?? 0).toFixed(2)),
      },
    });

    return resena;
  });
}

export async function listarResenasPorProfesional(
  profesionalId: number,
  { page, limit }: ListarResenasQuery,
) {
  const profesional = await prisma.profesional.findUnique({
    where: { idProfesional: profesionalId },
    select: { idProfesional: true },
  });

  if (!profesional) {
    throw new HttpError(404, 'Profesional no encontrado');
  }

  const skip = (page - 1) * limit;

  const [resenas, total] = await prisma.$transaction([
    prisma.resena.findMany({
      where: { profesionalId },
      orderBy: [{ creadoEn: 'desc' }, { idResena: 'desc' }],
      skip,
      take: limit,
      select: {
        idResena: true,
        citaId: true,
        clienteId: true,
        profesionalId: true,
        puntuacion: true,
        comentario: true,
        creadoEn: true,
      },
    }),
    prisma.resena.count({ where: { profesionalId } }),
  ]);

  return {
    data: resenas,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
