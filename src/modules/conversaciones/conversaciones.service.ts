import { prisma } from '../../config/db.js';
import { HttpError } from '../citas/citas.service.js';
import type { MensajesQuery } from './conversaciones.schema.js';

const incluirResumen = (usuarioId: number) => ({
  cliente: { select: { idUsuario: true, nombre: true, foto: true } },
  profesional: {
    select: { usuario: { select: { idUsuario: true, nombre: true, foto: true } } },
  },
  mensajes: {
    orderBy: { creadoEn: 'desc' as const },
    take: 1,
    select: { idMensaje: true, emisorId: true, texto: true, creadoEn: true },
  },
  _count: {
    select: { mensajes: { where: { leido: false, emisorId: { not: usuarioId } } } },
  },
});

function aResumen(conv: any, usuarioId: number) {
  const soyCliente = conv.cliente.idUsuario === usuarioId;
  const otro = soyCliente ? conv.profesional.usuario : conv.cliente;

  return {
    idConversacion: conv.idConversacion,
    interlocutorId: otro.idUsuario,
    nombre: otro.nombre,
    foto: otro.foto,
    noLeidos: conv._count.mensajes,
    ultimoMensaje: conv.mensajes[0] ?? null,
  };
}

type Resumen = ReturnType<typeof aResumen>;

async function comprobarParticipante(conversacionId: number, usuarioId: number) {
  const conv = await prisma.conversacion.findUnique({
    where: { idConversacion: conversacionId },
    include: { profesional: { select: { usuarioId: true } } },
  });
  if (!conv) throw new HttpError(404, 'Conversación no encontrada');

  const participa = conv.clienteId === usuarioId || conv.profesional.usuarioId === usuarioId;
  if (!participa) throw new HttpError(403, 'No participas en esta conversación');

  return conv;
}

export async function listarConversaciones(usuarioId: number) {
  const conversaciones = await prisma.conversacion.findMany({
    where: {
      OR: [{ clienteId: usuarioId }, { profesional: { usuarioId } }],
    },
    include: incluirResumen(usuarioId),
  });

  const resumenes: Resumen[] = conversaciones.map((c) => aResumen(c, usuarioId));

  const fecha = (r: Resumen) => r.ultimoMensaje?.creadoEn.getTime() ?? 0;
  return resumenes.sort((a, b) => fecha(b) - fecha(a));
}

export async function abrirConversacion(usuarioId: number, interlocutorId: number) {
  if (usuarioId === interlocutorId) {
    throw new HttpError(400, 'No puedes abrir una conversación contigo mismo');
  }

  const [yo, otro] = await Promise.all([
    prisma.usuario.findUnique({ where: { idUsuario: usuarioId }, include: { profesional: true } }),
    prisma.usuario.findUnique({ where: { idUsuario: interlocutorId }, include: { profesional: true } }),
  ]);
  if (!yo) throw new HttpError(401, 'No autorizado');
  if (!otro) throw new HttpError(404, 'Usuario no encontrado');

  let clienteId: number;
  let profesionalId: number;
  if (yo.rol === 'CLIENTE' && otro.rol === 'PROFESIONAL' && otro.profesional) {
    clienteId = yo.idUsuario;
    profesionalId = otro.profesional.idProfesional;
  } else if (yo.rol === 'PROFESIONAL' && yo.profesional && otro.rol === 'CLIENTE') {
    clienteId = otro.idUsuario;
    profesionalId = yo.profesional.idProfesional;
  } else {
    throw new HttpError(400, 'Solo se puede hablar entre un cliente y un profesional');
  }

  const conv = await prisma.conversacion.upsert({
    where: { clienteId_profesionalId: { clienteId, profesionalId } },
    update: {},
    create: { clienteId, profesionalId },
    include: incluirResumen(usuarioId),
  });

  return aResumen(conv, usuarioId);
}

export async function listarMensajes(usuarioId: number, conversacionId: number, { page, limit }: MensajesQuery) {
  await comprobarParticipante(conversacionId, usuarioId);

  const where = { conversacionId };
  const [total, data] = await Promise.all([
    prisma.mensaje.count({ where }),
    prisma.mensaje.findMany({
      where,
      orderBy: [{ creadoEn: 'desc' }, { idMensaje: 'desc' }],
      skip: (page - 1) * limit,
      take: limit,
    }),
  ]);

  return {
    data,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export async function enviarMensaje(usuarioId: number, conversacionId: number, texto: string) {
  await comprobarParticipante(conversacionId, usuarioId);

  return prisma.mensaje.create({
    data: { conversacionId, emisorId: usuarioId, texto },
  });
}

export async function marcarLeidos(usuarioId: number, conversacionId: number) {
  await comprobarParticipante(conversacionId, usuarioId);

  await prisma.mensaje.updateMany({
    where: { conversacionId, emisorId: { not: usuarioId }, leido: false },
    data: { leido: true },
  });
}