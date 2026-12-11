import { z } from 'zod';

export const citaIdParamSchema = z.object({
  citaId: z.coerce.number({ message: 'citaId inválido' }).int().positive('citaId inválido'),
});

export const profesionalIdParamSchema = z.object({
  id: z.coerce.number({ message: 'ID inválido' }).int().positive('ID inválido'),
});

export const crearResenaSchema = z
  .object({
    puntuacion: z
      .number({ message: 'La puntuación es obligatoria' })
      .int('La puntuación debe ser un número entero')
      .min(1, 'La puntuación mínima es 1')
      .max(5, 'La puntuación máxima es 5'),
    comentario: z.string().trim().max(1000, 'El comentario es demasiado largo').nullable().optional(),
  })
  .strict();

export const listarResenasQuerySchema = z.object({
  page: z.coerce.number({ message: 'page inválido' }).int().min(1, 'page debe ser al menos 1').default(1),
  limit: z.coerce
    .number({ message: 'limit inválido' })
    .int()
    .min(1, 'limit debe ser al menos 1')
    .max(50, 'limit no puede superar 50')
    .default(10),
});

export type CrearResenaInput = z.infer<typeof crearResenaSchema>;
export type ListarResenasQuery = z.infer<typeof listarResenasQuerySchema>;
