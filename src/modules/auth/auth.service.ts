import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { createUser, findUserByEmail } from "../users/users.service.js";
import type { Rol } from "@prisma/client";

export async function register(
  nombre: string,
  email: string,
  password: string,
  rol: Rol,
) {
  const existing = await findUserByEmail(email);
  if (existing) {
    throw new Error("Email ya registrado");
  }

  const hash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);
  return createUser(nombre, email, hash, rol);
}

export async function login(email: string, password: string) {
  const user = await findUserByEmail(email);
  if (!user) {
    throw new Error("Credenciales inválidas");
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    throw new Error("Credenciales inválidas");
  }

  const token = jwt.sign(
    { sub: user.idUsuario, email: user.email, rol: user.rol },
    env.JWT_SECRET,
    { expiresIn: "24h" },
  );

  return {
    usuario: {
      idUsuario: user.idUsuario,
      nombre: user.nombre,
      email: user.email,
      rol: user.rol,
      telefono: user.telefono,
      ciudad: user.ciudad,
      foto: user.foto,
      creadoEn: user.creadoEn,
    },
    token,
  };
}
