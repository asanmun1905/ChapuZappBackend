import { prisma } from '../../config/db.js';
import { HttpError } from '../citas/citas.service.js';
import type { ActualizarServicioInput, CrearServicioInput } from './servicios.schema.js';

async function idProfesionalDe(usuarioId: number) {
  const profesional = await prisma.profesional.findUnique({
    where: { usuarioId },
    select: { idProfesional: true },
  });
  if (!profesional) {
    throw new HttpError(403, 'El usuario no tiene perfil profesional');
  }
  return profesional.idProfesional;
}

function serializarServicio(s: {
  idServicio: number;
  profesionalId: number;
  nombre: string;
  descripcion: string | null;
  precio: unknown;
  duracionMin: number;
  creadoEn: Date;
}) {
  return {
    ...s,
    precio: Number(s.precio),
  };
}

export async function listarMisServicios(usuarioId: number) {
  const profesionalId = await idProfesionalDe(usuarioId);
  const servicios = await prisma.servicio.findMany({
    where: { profesionalId },
    orderBy: { idServicio: 'asc' },
    select: {
      idServicio: true,
      profesionalId: true,
      nombre: true,
      descripcion: true,
      precio: true,
      duracionMin: true,
      creadoEn: true,
    },
  });
  return servicios.map(serializarServicio);
}

export async function crearServicio(usuarioId: number, input: CrearServicioInput) {
  const profesionalId = await idProfesionalDe(usuarioId);

  try {
    const servicio = await prisma.servicio.create({
      data: {
        profesionalId,
        nombre: input.nombre,
        descripcion: input.descripcion && input.descripcion.length > 0 ? input.descripcion : null,
        precio: input.precio,
        duracionMin: input.duracionMin,
      },
      select: {
        idServicio: true,
        profesionalId: true,
        nombre: true,
        descripcion: true,
        precio: true,
        duracionMin: true,
        creadoEn: true,
      },
    });
    return serializarServicio(servicio);
  } catch (e: any) {
    if (e.code === 'P2002') {
      throw new HttpError(409, 'Ya tienes un servicio con ese nombre');
    }
    throw e;
  }
}

export async function actualizarServicio(
  usuarioId: number,
  idServicio: number,
  input: ActualizarServicioInput,
) {
  const profesionalId = await idProfesionalDe(usuarioId);

  const existente = await prisma.servicio.findUnique({
    where: { idServicio },
    select: { idServicio: true, profesionalId: true },
  });

  if (!existente) {
    throw new HttpError(404, 'Servicio no encontrado');
  }

  if (existente.profesionalId !== profesionalId) {
    throw new HttpError(403, 'No puedes modificar un servicio de otro profesional');
  }

  try {
    const actualizado = await prisma.servicio.update({
      where: { idServicio },
      data: {
        ...(input.nombre !== undefined ? { nombre: input.nombre } : {}),
        ...(input.descripcion !== undefined
          ? { descripcion: input.descripcion && input.descripcion.length > 0 ? input.descripcion : null }
          : {}),
        ...(input.precio !== undefined ? { precio: input.precio } : {}),
        ...(input.duracionMin !== undefined ? { duracionMin: input.duracionMin } : {}),
      },
      select: {
        idServicio: true,
        profesionalId: true,
        nombre: true,
        descripcion: true,
        precio: true,
        duracionMin: true,
        creadoEn: true,
      },
    });
    return serializarServicio(actualizado);
  } catch (e: any) {
    if (e.code === 'P2002') {
      throw new HttpError(409, 'Ya tienes un servicio con ese nombre');
    }
    throw e;
  }
}

export async function eliminarServicio(usuarioId: number, idServicio: number) {
  const profesionalId = await idProfesionalDe(usuarioId);

  const existente = await prisma.servicio.findUnique({
    where: { idServicio },
    select: { idServicio: true, profesionalId: true },
  });

  if (!existente) {
    throw new HttpError(404, 'Servicio no encontrado');
  }

  if (existente.profesionalId !== profesionalId) {
    throw new HttpError(403, 'No puedes borrar un servicio de otro profesional');
  }

  try {
    await prisma.servicio.delete({ where: { idServicio } });
  } catch (e: any) {
    if (e.code === 'P2003') {
      throw new HttpError(409, 'No se puede borrar un servicio que tiene citas asociadas');
    }
    throw e;
  }
}
