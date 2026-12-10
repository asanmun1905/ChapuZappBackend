import { prisma } from '../../config/db.js';
import type { Rol } from '@prisma/client';
import { cloudinary } from '../../config/cloudinary.js';

// Campos que devolvemos al exterior. passwordHash NO está: nunca sale de la API.
const camposPublicos = {
  idUsuario: true,
  nombre: true,
  email: true,
  rol: true,
  telefono: true,
  ciudad: true,
  foto: true,
  creadoEn: true,
};

export async function createUser(nombre: string, email: string, passwordHash: string, rol: Rol) {
  return prisma.usuario.create({
    data: { nombre, email, passwordHash, rol },
    select: camposPublicos,
  });
}

export async function findUserByEmail(email: string) {
  return prisma.usuario.findUnique({ where: { email } });
}

export async function findUserById(idUsuario: number) {
  return prisma.usuario.findUnique({
    where: { idUsuario },
    select: camposPublicos,
  });
}

export async function listUsers() {
  return prisma.usuario.findMany({
    select: camposPublicos,
    orderBy: { idUsuario: 'asc' },
  });
}

export async function updateUser(idUsuario: number, data: { nombre?: string; email?: string }) {
  return prisma.usuario.update({
    where: { idUsuario },
    data,
    select: camposPublicos,
  });
}

export async function updateMe(
  idUsuario: number,
  data: { nombre?: string; telefono?: string; ciudad?: string; foto?: string },
) {
  return prisma.usuario.update({
    where: { idUsuario },
    data,
    select: camposPublicos,
  });
}

export async function cambiarFoto(idUsuario: number, archivo: Express.Multer.File) {
  const imagen = `data:${archivo.mimetype};base64,${archivo.buffer.toString('base64')}`;

  const subida = await cloudinary.uploader.upload(imagen, {
    folder: 'chapuzapp/usuarios',
    public_id: `usuario-${idUsuario}`,
    overwrite: true,
    invalidate: true,
  });

  return prisma.usuario.update({
    where: { idUsuario },
    data: { foto: subida.secure_url },
    select: camposPublicos,
  });
}

export async function deleteUser(idUsuario: number) {
  return prisma.usuario.delete({ where: { idUsuario } });
}