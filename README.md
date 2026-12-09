## Base de datos (Supabase + Prisma)

La base de datos es PostgreSQL en Supabase y se maneja con Prisma. Es **compartida** por todo el equipo: si un compañero ya creó las tablas, tú no tienes que repetirlo.

### Requisitos

- Node.js y npm.
- Acceso al proyecto `chapuzapp` en Supabase.
- Docker, solo si quieres probar migraciones en una base local (ver más abajo).

### Configuración

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Crea tu archivo `.env` a partir de la plantilla:

   ```bash
   cp .env.example .env
   ```

3. En Supabase pulsa el botón **Connect** y copia dos cadenas de conexión:
   - **Transaction pooler** (puerto 6543) → `DATABASE_URL`. La usa la aplicación.
   - **Session pooler** (puerto 5432) → `DIRECT_URL`. La usa Prisma para crear tablas.

   Sustituye `[YOUR-PASSWORD]` por la contraseña de la base de datos, sin los corchetes.

4. Pon en `JWT_SECRET` un secreto propio. Puedes generar uno con:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

> El archivo `.env` contiene contraseñas. No se sube a GitHub y no se comparte.

### Crear las tablas

Aplica las migraciones que ya existen en `prisma/migrations`:

```bash
npx prisma migrate deploy
```

Si cambias `prisma/schema.prisma`, crea una migración nueva con:

```bash
npx prisma migrate dev --name nombre_del_cambio
```

> **Cuidado:** `migrate dev` y `migrate reset` pueden pedir borrar datos. Si tu `.env` apunta a Supabase (que es compartida), no los uses ahí. Para desarrollar una migración usa una base local (ver el apartado siguiente).

### Probar migraciones en una base local

Para no tocar Supabase, levanta el Postgres local del repositorio (hace falta Docker):

```bash
docker compose up -d
```

Y ejecuta Prisma con las variables delante del comando. Así no se usa tu `.env`:

```bash
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/app_db" DIRECT_URL="postgresql://postgres:postgres@localhost:5432/app_db" npx prisma migrate dev --name nombre_del_cambio
```

Lo mismo sirve para `migrate deploy`, `migrate reset` y `npm run seed`. Comprueba siempre que el comando lleva `localhost:5432` dos veces.

### Datos de prueba (seed)

```bash
npm run seed
```

Se puede ejecutar varias veces: no duplica nada y deja siempre los mismos datos. Crea:

| Tabla | Filas | Contenido |
| --- | --- | --- |
| Sector | 5 | Fontanería, Electricidad, Pintura, Limpieza y Carpintería. |
| Usuario | 12 | 4 clientes y 8 profesionales, todos de Málaga. |
| Servicio | 16 | Dos por profesional, con precio y duración. |
| Horario | 80 | De lunes a viernes, de 09:00 a 14:00 y de 16:00 a 19:00. |
| Cita | 13 | 6 completadas, 4 programadas, 3 pendientes y 1 cancelada (ver abajo). |
| Reseña | 5 | De citas completadas. La valoración media de cada profesional se calcula con ellas. |
| Día bloqueado | 3 | Nochebuena, Navidad y unas vacaciones. |
| Conversación / Mensaje | 2 / 5 | Una entre `cliente@` y `profesional@`, y otra entre Lucía y Marta López. |

Las citas pasadas están `COMPLETADA` y las futuras `PROGRAMADA` o `PENDIENTE`, con fechas fijas entre noviembre y diciembre de 2026. Hay una cita completada sin reseña, para probar el botón de valorar.

#### Cuentas de prueba

Todas usan la misma contraseña de desarrollo: `Chapuzapp123`. Solo es para desarrollo.

**Clientes**

| Email | Nombre |
| --- | --- |
| `cliente@chapuzapp.test` | Cliente de prueba |
| `lucia.garcia@chapuzapp.test` | Lucía García |
| `pedro.martin@chapuzapp.test` | Pedro Martín |
| `sara.navarro@chapuzapp.test` | Sara Navarro |

**Profesionales**

| Email | Nombre | Sector |
| --- | --- | --- |
| `profesional@chapuzapp.test` | Antonio Ruiz | Fontanería |
| `rafael.torres@chapuzapp.test` | Rafael Torres | Fontanería |
| `marta.lopez@chapuzapp.test` | Marta López | Electricidad |
| `laura.ramos@chapuzapp.test` | Laura Ramos | Electricidad |
| `marta.soler@chapuzapp.test` | Marta Soler | Pintura |
| `pablo.jimenez@chapuzapp.test` | Pablo Jiménez | Pintura |
| `carmen.sanchez@chapuzapp.test` | Carmen Sánchez | Limpieza |
| `javier.moreno@chapuzapp.test` | Javier Moreno | Carpintería |

Los emails `cliente@`, `lucia.garcia@`, `profesional@`, `marta.lopez@`, `carmen.sanchez@` y `javier.moreno@` ya existían antes del seed ampliado, así que las peticiones de Bruno y los inicios de sesión de la web y de Android siguen funcionando.

### Ver los datos

- En Supabase, en **Table Editor**.
- O en local con `npx prisma studio`.

### Estados de la cita

| Estado | Significado |
| --- | --- |
| `PENDIENTE` | Solicitud que el profesional todavía no ha aceptado. |
| `PROGRAMADA` | Cita aceptada y por hacer. Es el estado por defecto. |
| `COMPLETADA` | Cita ya realizada. Solo estas se pueden reseñar. |
| `CANCELADA` | Cita cancelada. No se borra, y su franja vuelve a quedar libre. |

### Tabla `Usuario`

| Campo | Descripción |
| --- | --- |
| `idUsuario` | Identificador. Se genera solo. |
| `nombre` | Nombre del usuario. |
| `email` | Correo. No puede repetirse. |
| `passwordHash` | Contraseña cifrada con bcrypt. |
| `rol` | `CLIENTE` o `PROFESIONAL`. |
| `telefono`, `ciudad`, `foto` | Opcionales. |
| `creadoEn`, `actualizadoEn` | Fechas de creación y de última modificación. |