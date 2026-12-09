import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient, Rol, EstadoCita } from '@prisma/client';

const prisma = new PrismaClient();

const SECTORES = ['Fontanería', 'Electricidad', 'Pintura', 'Limpieza', 'Carpintería'];

const CLIENTES = [
  { email: 'cliente@chapuzapp.test', nombre: 'Cliente de prueba', telefono: '600000001' },
  { email: 'lucia.garcia@chapuzapp.test', nombre: 'Lucía García', telefono: '600000002' },
  { email: 'pedro.martin@chapuzapp.test', nombre: 'Pedro Martín', telefono: '600000003' },
  { email: 'sara.navarro@chapuzapp.test', nombre: 'Sara Navarro', telefono: '600000004' },
];

const PROFESIONALES = [
  {
    email: 'profesional@chapuzapp.test',
    nombre: 'Antonio Ruiz',
    telefono: '611000001',
    sector: 'Fontanería',
    descripcion: 'Fontanero con 15 años de experiencia en el centro de Málaga.',
    direccion: 'Calle Larios 10, Málaga',
    servicios: [
      { nombre: 'Reparación de fugas', descripcion: 'Localización y arreglo de fugas de agua.', precio: 45, duracionMin: 60 },
      { nombre: 'Desatasco de tuberías', descripcion: 'Desatasco de fregaderos, duchas y bajantes.', precio: 60, duracionMin: 90 },
    ],
  },
  {
    email: 'marta.lopez@chapuzapp.test',
    nombre: 'Marta López',
    telefono: '611000002',
    sector: 'Electricidad',
    descripcion: 'Electricista instaladora autorizada en Teatinos y alrededores.',
    direccion: 'Calle Doctor Ortiz Ramos 5, Málaga',
    servicios: [
      { nombre: 'Revisión de instalación eléctrica', descripcion: 'Revisión del cuadro y de los enchufes.', precio: 50, duracionMin: 60 },
      { nombre: 'Instalación de punto de luz', descripcion: 'Nuevo punto de luz o enchufe.', precio: 35, duracionMin: 45 },
    ],
  },
  {
    email: 'carmen.sanchez@chapuzapp.test',
    nombre: 'Carmen Sánchez',
    telefono: '611000003',
    sector: 'Limpieza',
    descripcion: 'Limpieza de hogares y oficinas en Pedregalejo y El Palo.',
    direccion: 'Calle Bruselas 20, Málaga',
    servicios: [
      { nombre: 'Limpieza general del hogar', descripcion: 'Limpieza de todas las estancias.', precio: 40, duracionMin: 120 },
      { nombre: 'Limpieza a fondo', descripcion: 'Limpieza profunda de cocina y baños.', precio: 70, duracionMin: 180 },
    ],
  },
  {
    email: 'javier.moreno@chapuzapp.test',
    nombre: 'Javier Moreno',
    telefono: '611000004',
    sector: 'Carpintería',
    descripcion: 'Carpintero de muebles a medida en Huelin.',
    direccion: 'Calle Eduardo Domínguez Ávila 8, Málaga',
    servicios: [
      { nombre: 'Montaje de muebles', descripcion: 'Montaje de muebles de cualquier tienda.', precio: 30, duracionMin: 90 },
      { nombre: 'Reparación de puertas', descripcion: 'Ajuste y reparación de puertas y bisagras.', precio: 40, duracionMin: 60 },
    ],
  },
  {
    email: 'rafael.torres@chapuzapp.test',
    nombre: 'Rafael Torres',
    telefono: '611000005',
    sector: 'Fontanería',
    descripcion: 'Fontanero de urgencias en Teatinos y Churriana.',
    direccion: 'Avenida de Velázquez 120, Málaga',
    servicios: [
      { nombre: 'Instalación de grifería', descripcion: 'Cambio e instalación de grifos y mezcladores.', precio: 55, duracionMin: 60 },
      { nombre: 'Revisión de calentador', descripcion: 'Revisión y puesta a punto del calentador.', precio: 50, duracionMin: 45 },
    ],
  },
  {
    email: 'laura.ramos@chapuzapp.test',
    nombre: 'Laura Ramos',
    telefono: '611000006',
    sector: 'Electricidad',
    descripcion: 'Electricista especializada en reformas en el Centro y el Soho.',
    direccion: 'Calle Granada 8, Málaga',
    servicios: [
      { nombre: 'Instalación de enchufes', descripcion: 'Nuevos enchufes e interruptores.', precio: 35, duracionMin: 45 },
      { nombre: 'Revisión del cuadro eléctrico', descripcion: 'Revisión de protecciones y cableado.', precio: 60, duracionMin: 60 },
    ],
  },
  {
    email: 'marta.soler@chapuzapp.test',
    nombre: 'Marta Soler',
    telefono: '611000007',
    sector: 'Pintura',
    descripcion: 'Pintora de interiores y fachadas con 10 años de experiencia.',
    direccion: 'Calle Victoria 12, Málaga',
    servicios: [
      { nombre: 'Pintura de habitación', descripcion: 'Pintura de paredes y techo de una habitación.', precio: 150, duracionMin: 240 },
      { nombre: 'Pintura de fachada', descripcion: 'Pintura exterior con protección contra la humedad.', precio: 300, duracionMin: 360 },
    ],
  },
  {
    email: 'pablo.jimenez@chapuzapp.test',
    nombre: 'Pablo Jiménez',
    telefono: '611000008',
    sector: 'Pintura',
    descripcion: 'Pintor y alisado de paredes en Pedregalejo y El Palo.',
    direccion: 'Calle Cervantes 5, Málaga',
    servicios: [
      { nombre: 'Alisado de paredes', descripcion: 'Eliminación de gotelé y alisado.', precio: 120, duracionMin: 300 },
      { nombre: 'Pintura de techos', descripcion: 'Pintura de techos de una o varias estancias.', precio: 80, duracionMin: 180 },
    ],
  },
];

// diaSemana: 1 = lunes ... 5 = viernes. Mismo horario para todos los profesionales.
const DIAS = [1, 2, 3, 4, 5];
const TURNOS = [
  { horaInicio: '09:00', horaFin: '14:00' },
  { horaInicio: '16:00', horaFin: '19:00' },
];

type CitaSeed = {
  cliente: string;
  profesional: string;
  servicio: string;
  inicio: string;
  estado: EstadoCita;
  direccion?: string;
  nota?: string;
  resena?: { puntuacion: number; comentario?: string };
};

// Fechas fijas para que el seed deje siempre los mismos datos.
// Las pasadas están COMPLETADAS (algunas con reseña); las futuras, PROGRAMADAS o PENDIENTES.
const CITAS: CitaSeed[] = [
  // Pasadas y completadas
  { cliente: 'cliente@chapuzapp.test', profesional: 'profesional@chapuzapp.test', servicio: 'Desatasco de tuberías', inicio: '2026-11-10T09:00:00Z', estado: EstadoCita.COMPLETADA, direccion: 'Calle Campanillas 3, Málaga', resena: { puntuacion: 5, comentario: 'Muy puntual y lo dejó todo limpio.' } },
  { cliente: 'lucia.garcia@chapuzapp.test', profesional: 'marta.lopez@chapuzapp.test', servicio: 'Revisión de instalación eléctrica', inicio: '2026-11-18T10:00:00Z', estado: EstadoCita.COMPLETADA, direccion: 'Calle Mármoles 18, Málaga', resena: { puntuacion: 4, comentario: 'Buen trabajo y me explicó todo el cuadro.' } },
  { cliente: 'pedro.martin@chapuzapp.test', profesional: 'marta.soler@chapuzapp.test', servicio: 'Pintura de habitación', inicio: '2026-11-24T09:00:00Z', estado: EstadoCita.COMPLETADA, direccion: 'Calle Cuarteles 30, Málaga', resena: { puntuacion: 5, comentario: 'La habitación quedó impecable.' } },
  { cliente: 'sara.navarro@chapuzapp.test', profesional: 'laura.ramos@chapuzapp.test', servicio: 'Instalación de enchufes', inicio: '2026-11-26T16:00:00Z', estado: EstadoCita.COMPLETADA, direccion: 'Paseo de Reding 7, Málaga', resena: { puntuacion: 3, comentario: 'Todo bien, aunque llegó con algo de retraso.' } },
  { cliente: 'cliente@chapuzapp.test', profesional: 'carmen.sanchez@chapuzapp.test', servicio: 'Limpieza general del hogar', inicio: '2026-11-30T09:00:00Z', estado: EstadoCita.COMPLETADA, direccion: 'Calle Campanillas 3, Málaga' },
  { cliente: 'lucia.garcia@chapuzapp.test', profesional: 'rafael.torres@chapuzapp.test', servicio: 'Instalación de grifería', inicio: '2026-12-02T11:00:00Z', estado: EstadoCita.COMPLETADA, direccion: 'Calle Mármoles 18, Málaga', resena: { puntuacion: 5, comentario: 'Rápido y sin dejar manchas.' } },
  // Cancelada
  { cliente: 'lucia.garcia@chapuzapp.test', profesional: 'javier.moreno@chapuzapp.test', servicio: 'Montaje de muebles', inicio: '2026-12-04T16:00:00Z', estado: EstadoCita.CANCELADA, direccion: 'Calle Mármoles 18, Málaga' },
  // Futuras
  { cliente: 'cliente@chapuzapp.test', profesional: 'profesional@chapuzapp.test', servicio: 'Reparación de fugas', inicio: '2026-12-15T09:00:00Z', estado: EstadoCita.PROGRAMADA, direccion: 'Calle Campanillas 3, Málaga' },
  { cliente: 'lucia.garcia@chapuzapp.test', profesional: 'marta.lopez@chapuzapp.test', servicio: 'Instalación de punto de luz', inicio: '2026-12-16T10:00:00Z', estado: EstadoCita.PENDIENTE, direccion: 'Calle Mármoles 18, Málaga', nota: 'Quiero añadir un enchufe junto a la ventana.' },
  { cliente: 'pedro.martin@chapuzapp.test', profesional: 'profesional@chapuzapp.test', servicio: 'Reparación de fugas', inicio: '2026-12-17T16:00:00Z', estado: EstadoCita.PENDIENTE, direccion: 'Calle Cuarteles 30, Málaga', nota: 'Gotea la tubería debajo del fregadero.' },
  { cliente: 'sara.navarro@chapuzapp.test', profesional: 'carmen.sanchez@chapuzapp.test', servicio: 'Limpieza a fondo', inicio: '2026-12-18T09:00:00Z', estado: EstadoCita.PROGRAMADA, direccion: 'Paseo de Reding 7, Málaga' },
  { cliente: 'cliente@chapuzapp.test', profesional: 'marta.soler@chapuzapp.test', servicio: 'Pintura de fachada', inicio: '2026-12-21T09:00:00Z', estado: EstadoCita.PENDIENTE, direccion: 'Calle Campanillas 3, Málaga', nota: 'La fachada tiene manchas de humedad.' },
  { cliente: 'pedro.martin@chapuzapp.test', profesional: 'javier.moreno@chapuzapp.test', servicio: 'Reparación de puertas', inicio: '2026-12-22T16:00:00Z', estado: EstadoCita.PROGRAMADA, direccion: 'Calle Cuarteles 30, Málaga' },
];

const DIAS_BLOQUEADOS = [
  { profesional: 'profesional@chapuzapp.test', fecha: '2026-12-24', motivo: 'Nochebuena' },
  { profesional: 'profesional@chapuzapp.test', fecha: '2026-12-25', motivo: 'Navidad' },
  { profesional: 'marta.lopez@chapuzapp.test', fecha: '2026-12-31', motivo: 'Vacaciones' },
];

const CONVERSACIONES = [
  {
    cliente: 'cliente@chapuzapp.test',
    profesional: 'profesional@chapuzapp.test',
    mensajes: [
      { de: 'cliente', texto: 'Hola Antonio, ¿puedes venir el lunes a las 9 a revisar una fuga?', leido: true },
      { de: 'profesional', texto: 'Hola, sí, el lunes a las 9 me viene bien. ¿Me pasas la dirección?', leido: true },
      { de: 'cliente', texto: 'Calle Campanillas 3, Málaga. Gracias.', leido: false },
    ],
  },
  {
    cliente: 'lucia.garcia@chapuzapp.test',
    profesional: 'marta.lopez@chapuzapp.test',
    mensajes: [
      { de: 'cliente', texto: 'Buenas tardes, necesito un punto de luz nuevo en el salón.', leido: true },
      { de: 'profesional', texto: 'Perfecto, puedo pasarme el miércoles por la mañana.', leido: false },
    ],
  },
];

async function main() {
  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS ?? 10);
  const passwordHash = await bcrypt.hash('Chapuzapp123', saltRounds);

  // 1. Sectores
  const sectorIds: Record<string, number> = {};
  for (const nombre of SECTORES) {
    const sector = await prisma.sector.upsert({
      where: { nombre },
      update: {},
      create: { nombre },
    });
    sectorIds[nombre] = sector.idSector;
  }

  // 2. Clientes
  const clienteIds: Record<string, number> = {};
  for (const c of CLIENTES) {
    const usuario = await prisma.usuario.upsert({
      where: { email: c.email },
      update: {},
      create: {
        nombre: c.nombre,
        email: c.email,
        passwordHash,
        rol: Rol.CLIENTE,
        telefono: c.telefono,
        ciudad: 'Málaga',
      },
    });
    clienteIds[c.email] = usuario.idUsuario;
  }

  // 3. Profesionales con sus servicios y horarios
  const profesionalIds: Record<string, number> = {};
  const profesionalUsuarioIds: Record<string, number> = {};
  const servicioIds: Record<string, number> = {};
  const servicioDuracion: Record<string, number> = {};

  for (const p of PROFESIONALES) {
    const usuario = await prisma.usuario.upsert({
      where: { email: p.email },
      update: {},
      create: {
        nombre: p.nombre,
        email: p.email,
        passwordHash,
        rol: Rol.PROFESIONAL,
        telefono: p.telefono,
        ciudad: 'Málaga',
      },
    });
    profesionalUsuarioIds[p.email] = usuario.idUsuario;

    const profesional = await prisma.profesional.upsert({
      where: { usuarioId: usuario.idUsuario },
      update: {},
      create: {
        usuarioId: usuario.idUsuario,
        sectorId: sectorIds[p.sector],
        descripcion: p.descripcion,
        direccion: p.direccion,
      },
    });
    profesionalIds[p.email] = profesional.idProfesional;

    for (const s of p.servicios) {
      const servicio = await prisma.servicio.upsert({
        where: {
          profesionalId_nombre: { profesionalId: profesional.idProfesional, nombre: s.nombre },
        },
        update: {},
        create: {
          profesionalId: profesional.idProfesional,
          nombre: s.nombre,
          descripcion: s.descripcion,
          precio: s.precio,
          duracionMin: s.duracionMin,
        },
      });
      const clave = `${p.email}|${s.nombre}`;
      servicioIds[clave] = servicio.idServicio;
      servicioDuracion[clave] = s.duracionMin;
    }

    for (const diaSemana of DIAS) {
      for (const turno of TURNOS) {
        await prisma.horario.upsert({
          where: {
            profesionalId_diaSemana_horaInicio: {
              profesionalId: profesional.idProfesional,
              diaSemana,
              horaInicio: turno.horaInicio,
            },
          },
          update: {},
          create: {
            profesionalId: profesional.idProfesional,
            diaSemana,
            horaInicio: turno.horaInicio,
            horaFin: turno.horaFin,
          },
        });
      }
    }
  }

  // 4. Citas: se borran solo las de los clientes del seed y se vuelven a crear.
  // Al borrar una cita se borra también su reseña (onDelete: Cascade).
  await prisma.cita.deleteMany({
    where: { clienteId: { in: Object.values(clienteIds) } },
  });

  let totalResenas = 0;

  for (const c of CITAS) {
    const clave = `${c.profesional}|${c.servicio}`;
    const inicio = new Date(c.inicio);
    const fin = new Date(inicio.getTime() + servicioDuracion[clave]! * 60_000);

    const cita = await prisma.cita.create({
      data: {
        clienteId: clienteIds[c.cliente]!,
        profesionalId: profesionalIds[c.profesional]!,
        servicioId: servicioIds[clave]!,
        inicio,
        fin,
        estado: c.estado,
        direccion: c.direccion ?? null,
        nota: c.nota ?? null,
      },
    });

    // 5. Reseña de la cita (solo las completadas que llevan reseña)
    if (c.resena) {
      await prisma.resena.create({
        data: {
          citaId: cita.idCita,
          clienteId: clienteIds[c.cliente]!,
          profesionalId: profesionalIds[c.profesional]!,
          puntuacion: c.resena.puntuacion,
          comentario: c.resena.comentario ?? null,
        },
      });
      totalResenas++;
    }
  }

  // 6. Valoración media de cada profesional, calculada con sus reseñas
  for (const idProfesional of Object.values(profesionalIds)) {
    const { _avg } = await prisma.resena.aggregate({
      where: { profesionalId: idProfesional },
      _avg: { puntuacion: true },
    });
    const media = _avg.puntuacion === null ? 0 : Math.round(_avg.puntuacion * 10) / 10;
    await prisma.profesional.update({
      where: { idProfesional },
      data: { valoracionMedia: media },
    });
  }

  // 7. Días bloqueados
  for (const d of DIAS_BLOQUEADOS) {
    const profesionalId = profesionalIds[d.profesional]!;
    const fecha = new Date(`${d.fecha}T00:00:00Z`);
    await prisma.diaBloqueado.upsert({
      where: { profesionalId_fecha: { profesionalId, fecha } },
      update: { motivo: d.motivo },
      create: { profesionalId, fecha, motivo: d.motivo },
    });
  }

  // 8. Conversaciones: se vuelven a crear sus mensajes en cada ejecución
  const inicioChat = Date.parse('2026-12-07T10:00:00Z');
  let totalMensajes = 0;

  for (const conv of CONVERSACIONES) {
    const clienteId = clienteIds[conv.cliente]!;
    const profesionalId = profesionalIds[conv.profesional]!;
    const profesionalUsuarioId = profesionalUsuarioIds[conv.profesional]!;

    const conversacion = await prisma.conversacion.upsert({
      where: { clienteId_profesionalId: { clienteId, profesionalId } },
      update: {},
      create: { clienteId, profesionalId },
    });

    await prisma.mensaje.deleteMany({
      where: { conversacionId: conversacion.idConversacion },
    });

    for (const [i, m] of conv.mensajes.entries()) {
      await prisma.mensaje.create({
        data: {
          conversacionId: conversacion.idConversacion,
          emisorId: m.de === 'cliente' ? clienteId : profesionalUsuarioId,
          texto: m.texto,
          leido: m.leido,
          creadoEn: new Date(inicioChat + i * 5 * 60_000),
        },
      });
      totalMensajes++;
    }
  }

  console.log(
    `Seed completado: ${SECTORES.length} sectores, ${CLIENTES.length} clientes, ` +
      `${PROFESIONALES.length} profesionales, ${CITAS.length} citas, ${totalResenas} reseñas, ` +
      `${DIAS_BLOQUEADOS.length} días bloqueados, ${CONVERSACIONES.length} conversaciones y ${totalMensajes} mensajes`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });