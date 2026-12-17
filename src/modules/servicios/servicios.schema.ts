import { z } from 'zod';

export const servicioIdParamSchema = z.object({
  id: z.coerce.number({ message: 'ID inválido' }).int().positive('ID inválido'),
});

export const crearServicioSchema = z
  .object({
    nombre: z
      .string({ message: 'El nombre es obligatorio' })
      .trim()
      .min(2, 'El nombre debe tener al menos 2 caracteres')
      .max(120, 'El nombre es demasiado largo'),
    descripcion: z
      .string()
      .trim()
      .max(500, 'La descripción es demasiado larga')
      .nullable()
      .optional(),
    precio: z
      .number({ message: 'El precio es obligatorio' })
      .positive('El precio debe ser mayor que 0')
      .max(999999.99, 'El precio es demasiado alto'),
    duracionMin: z
      .number({ message: 'La duración es obligatoria' })
      .int('La duración debe ser un número entero de minutos')
      .min(15, 'La duración mínima es 15 minutos')
      .max(480, 'La duración máxima es 480 minutos'),
  })
  .strict();

export const actualizarServicioSchema = crearServicioSchema
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debes enviar al menos un campo para actualizar',
  });

export type CrearServicioInput = z.infer<typeof crearServicioSchema>;
export type ActualizarServicioInput = z.infer<typeof actualizarServicioSchema>;
