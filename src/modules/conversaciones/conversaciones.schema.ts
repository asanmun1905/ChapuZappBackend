import { z } from 'zod';

// POST /api/conversaciones (body JSON)
export const abrirConversacionSchema = z
  .object({
    interlocutorId: z
      .number({ message: 'El interlocutor es obligatorio' })
      .int('Interlocutor inválido')
      .positive('Interlocutor inválido'),
  })
  .strict();

// POST /api/conversaciones/:id/mensajes (body JSON)
export const enviarMensajeSchema = z
  .object({
    texto: z
      .string({ message: 'El texto es obligatorio' })
      .trim()
      .min(1, 'El mensaje no puede estar vacío')
      .max(1000, 'El mensaje no puede superar los 1000 caracteres'),
  })
  .strict();

// :id de la ruta (llega como texto)
export const idParamSchema = z.object({
  id: z.coerce.number({ message: 'ID inválido' }).int().positive('ID inválido'),
});

// GET /api/conversaciones/:id/mensajes?page=1&limit=10
export const mensajesQuerySchema = z.object({
  page: z.coerce.number({ message: 'page inválido' }).int().min(1, 'page debe ser al menos 1').default(1),
  limit: z.coerce
    .number({ message: 'limit inválido' })
    .int()
    .min(1, 'limit debe ser al menos 1')
    .max(50, 'limit no puede superar 50')
    .default(10),
});

export type AbrirConversacionInput = z.infer<typeof abrirConversacionSchema>;
export type EnviarMensajeInput = z.infer<typeof enviarMensajeSchema>;
export type MensajesQuery = z.infer<typeof mensajesQuerySchema>;