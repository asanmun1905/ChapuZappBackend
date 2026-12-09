-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "EstadoCita" ADD VALUE 'PENDIENTE';
ALTER TYPE "EstadoCita" ADD VALUE 'COMPLETADA';

-- AlterTable
ALTER TABLE "Cita" ADD COLUMN     "direccion" TEXT,
ADD COLUMN     "nota" TEXT;

-- CreateTable
CREATE TABLE "Resena" (
    "idResena" SERIAL NOT NULL,
    "citaId" INTEGER NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "profesionalId" INTEGER NOT NULL,
    "puntuacion" INTEGER NOT NULL,
    "comentario" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Resena_pkey" PRIMARY KEY ("idResena")
);

-- CreateTable
CREATE TABLE "DiaBloqueado" (
    "idDiaBloqueado" SERIAL NOT NULL,
    "profesionalId" INTEGER NOT NULL,
    "fecha" DATE NOT NULL,
    "motivo" TEXT,

    CONSTRAINT "DiaBloqueado_pkey" PRIMARY KEY ("idDiaBloqueado")
);

-- CreateTable
CREATE TABLE "Conversacion" (
    "idConversacion" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "profesionalId" INTEGER NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Conversacion_pkey" PRIMARY KEY ("idConversacion")
);

-- CreateTable
CREATE TABLE "Mensaje" (
    "idMensaje" SERIAL NOT NULL,
    "conversacionId" INTEGER NOT NULL,
    "emisorId" INTEGER NOT NULL,
    "texto" TEXT NOT NULL,
    "leido" BOOLEAN NOT NULL DEFAULT false,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Mensaje_pkey" PRIMARY KEY ("idMensaje")
);

-- CreateIndex
CREATE UNIQUE INDEX "Resena_citaId_key" ON "Resena"("citaId");

-- CreateIndex
CREATE INDEX "Resena_profesionalId_creadoEn_idx" ON "Resena"("profesionalId", "creadoEn");

-- CreateIndex
CREATE UNIQUE INDEX "DiaBloqueado_profesionalId_fecha_key" ON "DiaBloqueado"("profesionalId", "fecha");

-- CreateIndex
CREATE UNIQUE INDEX "Conversacion_clienteId_profesionalId_key" ON "Conversacion"("clienteId", "profesionalId");

-- CreateIndex
CREATE INDEX "Mensaje_conversacionId_creadoEn_idx" ON "Mensaje"("conversacionId", "creadoEn");

-- AddForeignKey
ALTER TABLE "Resena" ADD CONSTRAINT "Resena_citaId_fkey" FOREIGN KEY ("citaId") REFERENCES "Cita"("idCita") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resena" ADD CONSTRAINT "Resena_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Usuario"("idUsuario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Resena" ADD CONSTRAINT "Resena_profesionalId_fkey" FOREIGN KEY ("profesionalId") REFERENCES "Profesional"("idProfesional") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiaBloqueado" ADD CONSTRAINT "DiaBloqueado_profesionalId_fkey" FOREIGN KEY ("profesionalId") REFERENCES "Profesional"("idProfesional") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversacion" ADD CONSTRAINT "Conversacion_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Usuario"("idUsuario") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversacion" ADD CONSTRAINT "Conversacion_profesionalId_fkey" FOREIGN KEY ("profesionalId") REFERENCES "Profesional"("idProfesional") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mensaje" ADD CONSTRAINT "Mensaje_conversacionId_fkey" FOREIGN KEY ("conversacionId") REFERENCES "Conversacion"("idConversacion") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mensaje" ADD CONSTRAINT "Mensaje_emisorId_fkey" FOREIGN KEY ("emisorId") REFERENCES "Usuario"("idUsuario") ON DELETE RESTRICT ON UPDATE CASCADE;
