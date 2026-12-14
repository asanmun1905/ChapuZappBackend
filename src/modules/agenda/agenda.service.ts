import { EstadoCita } from '@prisma/client';
import { prisma } from '../../config/db.js';
import { HttpError } from '../citas/citas.service.js';
import type { AgendaQuery, BloquearDiaInput, CambiarEstadoInput, HorarioInput } from './agenda.schema.js';

const UN_DIA_EN_MS = 24 * 60 * 60 * 1000;

// Qué cambios de estado puede hacer el profesional
const TRANSICIONES: Record<EstadoCita, EstadoCita[]> = {
  PENDIENTE: [EstadoCita.PROGRAMADA, EstadoCita.CANCELADA],
  PROGRAMADA: [EstadoCita.COMPLETADA],
  COMPLETADA: [],
  CANCELADA: [],
};

const DATOS_AGENDA = {
  cliente: { select: { nombre: true } },
  servicio: { select: { nombre: true } },
} as const;

// El token dice qué usuario eres; aquí se busca su ficha de profesional
async function idProfesionalDe(usuarioId: number) {
  const profesional = await prisma.profesional.findUnique({ where: { usuarioId } });
  if (!profesional) throw new HttpError(403, 'El usuario no es profesional');
  return profesional.idProfesional;
}

type CitaConNombres = {
  idCita: number;
  clienteId: number;
  profesionalId: number;
  servicioId: number;
  inicio: Date;
  fin: Date;
  estado: EstadoCita;
  creadoEn: Date;
  direccion: string | null;
  nota: string | null;
  cliente: { nombre: string };
  servicio: { nombre: string };
};

// Respuesta plana, con los mismos nombres que usa la web (CitaAgenda)
function aCitaAgenda({ cliente, servicio, ...cita }: CitaConNombres) {
  return { ...cita, clienteNombre: cliente.nombre, servicioNombre: servicio.nombre };
}

// ---- Citas ----

export async function obtenerAgenda(usuarioId: number, { desde, hasta }: AgendaQuery) {
  const profesionalId = await idProfesionalDe(usuarioId);
  const inicioRango = new Date(`${desde}T00:00:00Z`);
  const finRango = new Date(new Date(`${hasta}T00:00:00Z`).getTime() + UN_DIA_EN_MS);

  const citas = await prisma.cita.findMany({
    where: { profesionalId, inicio: { gte: inicioRango, lt: finRango } },
    orderBy: { inicio: 'asc' },
    include: DATOS_AGENDA,
  });
  return citas.map(aCitaAgenda);
}

export async function cambiarEstado(usuarioId: number, idCita: number, { estado }: CambiarEstadoInput) {
  const profesionalId = await idProfesionalDe(usuarioId);

  const cita = await prisma.cita.findUnique({ where: { idCita } });
  if (!cita) throw new HttpError(404, 'Cita no encontrada');
  if (cita.profesionalId !== profesionalId) {
    throw new HttpError(403, 'La cita es de otro profesional');
  }
  if (!TRANSICIONES[cita.estado].includes(estado)) {
    throw new HttpError(409, `No se puede pasar de ${cita.estado} a ${estado}`);
  }

  const actualizada = await prisma.cita.update({
    where: { idCita },
    data: { estado },
    include: DATOS_AGENDA,
  });
  return aCitaAgenda(actualizada);
}

// ---- Horario ----

async function horarioDe(profesionalId: number) {
  return prisma.horario.findMany({
    where: { profesionalId },
    orderBy: [{ diaSemana: 'asc' }, { horaInicio: 'asc' }],
  });
}

export async function obtenerHorario(usuarioId: number) {
  return horarioDe(await idProfesionalDe(usuarioId));
}

export async function guardarHorario(usuarioId: number, { tramos }: HorarioInput) {
  const profesionalId = await idProfesionalDe(usuarioId);

  // Se borra el horario anterior y se crea el nuevo; si algo falla, no cambia nada
  await prisma.$transaction([
    prisma.horario.deleteMany({ where: { profesionalId } }),
    prisma.horario.createMany({ data: tramos.map((t) => ({ ...t, profesionalId })) }),
  ]);
  return horarioDe(profesionalId);
}

// ---- Días bloqueados ----

// La base de datos devuelve un Date; el contrato pide "AAAA-MM-DD"
function aDia<T extends { fecha: Date }>(dia: T) {
  return { ...dia, fecha: dia.fecha.toISOString().slice(0, 10) };
}

export async function listarDiasBloqueados(usuarioId: number) {
  const profesionalId = await idProfesionalDe(usuarioId);
  const dias = await prisma.diaBloqueado.findMany({
    where: { profesionalId },
    orderBy: { fecha: 'asc' },
  });
  return dias.map(aDia);
}

export async function bloquearDia(usuarioId: number, { fecha, motivo }: BloquearDiaInput) {
  const profesionalId = await idProfesionalDe(usuarioId);
  const dia = new Date(`${fecha}T00:00:00Z`);

  const yaExiste = await prisma.diaBloqueado.findFirst({ where: { profesionalId, fecha: dia } });
  if (yaExiste) throw new HttpError(409, 'El día ya está bloqueado');

  const creado = await prisma.diaBloqueado.create({
    data: { profesionalId, fecha: dia, motivo: motivo ?? null },
  });
  return aDia(creado);
}

export async function desbloquearDia(usuarioId: number, fecha: string) {
  const profesionalId = await idProfesionalDe(usuarioId);
  const { count } = await prisma.diaBloqueado.deleteMany({
    where: { profesionalId, fecha: new Date(`${fecha}T00:00:00Z`) },
  });
  if (count === 0) throw new HttpError(404, 'Ese día no está bloqueado');
}