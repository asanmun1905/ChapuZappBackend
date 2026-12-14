import { z } from "zod";

const fecha = z.iso.date({
  message: "La fecha debe tener el formato AAAA-MM-DD",
});
const hora = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "La hora debe tener el formato HH:MM");

// GET /api/profesionales/me/agenda?desde=...&hasta=...
export const agendaQuerySchema = z
  .object({ desde: fecha, hasta: fecha })
  .refine((d) => d.desde <= d.hasta, {
    message: "hasta no puede ser anterior a desde",
    path: ["hasta"],
  });

// PATCH /api/profesionales/me/agenda/citas/:id/estado
export const cambiarEstadoSchema = z
  .object({
    estado: z.enum(["PROGRAMADA", "CANCELADA", "COMPLETADA"], {
      message: "Estado no válido",
    }),
  })
  .strict();

const tramoSchema = z
  .object({
    diaSemana: z.number().int().min(0).max(6),
    horaInicio: hora,
    horaFin: hora,
  })
  .strict()
  .refine((t) => t.horaFin > t.horaInicio, {
    message: "La hora de fin debe ser posterior a la de inicio",
  });

// PUT /api/profesionales/me/horario
export const horarioSchema = z
  .object({ tramos: z.array(tramoSchema) })
  .strict()
  .refine(
    ({ tramos }) =>
      tramos.every((a, i) =>
        tramos.every(
          (b, j) =>
            i === j ||
            a.diaSemana !== b.diaSemana ||
            a.horaFin <= b.horaInicio ||
            b.horaFin <= a.horaInicio,
        ),
      ),
    { message: "Hay tramos que se solapan", path: ["tramos"] },
  );

  // POST /api/profesionales/me/dias-bloqueados
  export const bloquearDiaSchema = z
    .object({ 
        fecha: fecha.refine((f) => f >= new Date().toISOString().slice(0, 10), 'No se puede bloquear un día pasado'),
        motivo: z.string().trim().max(200).nullish()
     }).strict();

// DELETE /api/profesionales/me/dias-bloqueados/:fecha
export const fechaParamSchema = z.object({ fecha });

export type AgendaQuery = z.infer<typeof agendaQuerySchema>;
export type CambiarEstadoInput = z.infer<typeof cambiarEstadoSchema>;
export type HorarioInput = z.infer<typeof horarioSchema>;
export type BloquearDiaInput = z.infer<typeof bloquearDiaSchema>;