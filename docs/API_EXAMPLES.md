# Ejemplos de uso de la API

## Endpoints disponibles

### Health Check
```bash
curl http://localhost:3000/health
```

Respuesta:
```json
{"ok": true}
```

---

## Auth

### Registro de usuario
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","name":"Test User","password":"password123"}'
```

**Response (201):**
```json
{
  "user": {
    "id": 1,
    "email": "test@example.com",
    "name": "Test User",
    "createdAt": "2025-11-04T11:34:54.797Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Response (200):**
```json
{
  "user": {
    "id": 1,
    "email": "test@example.com",
    "name": "Test User",
    "createdAt": "2025-11-04T11:34:54.797Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Casos de error

**Email ya registrado (409):**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -d '{"email":"test@example.com","name":"Test","password":"12345678"}'

# {"message":"Email ya registrado"}
```

**Credenciales inválidas (401):**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -d '{"email":"test@example.com","password":"wrongpassword"}'

# {"message":"Credenciales inválidas"}
```

**Validación de contraseña (400):**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -d '{"email":"new@example.com","name":"User","password":"123"}'

# {"message":"...La contraseña debe tener al menos 8 caracteres..."}
```

---

## Users

### Listar usuarios
```bash
curl http://localhost:3000/api/users
```

### Obtener usuario por ID
```bash
curl http://localhost:3000/api/users/1
```

### Actualizar usuario
```bash
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Nuevo Nombre","email":"nuevo@email.com"}'
```

### Eliminar usuario
```bash
curl -X DELETE http://localhost:3000/api/users/1
```

---

## Validación con Zod

La API valida automáticamente los datos de entrada usando Zod.

### Ejemplo de validación fallida

**Request:**
```bash
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"email":"invalid","name":"A"}'
```

**Response (400):**
```json
{
  "errors": {
    "formErrors": [],
    "fieldErrors": {
      "name": ["El nombre debe tener al menos 2 caracteres"],
      "email": ["Email inválido"]
    }
  }
}
```

### Ejemplo de validación exitosa

**Request:**
```bash
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Juan Pérez"}'
```

**Response (200):**
```json
{
  "id": 1,
  "email": "usuario@example.com",
  "name": "Juan Pérez",
  "createdAt": "2024-11-04T11:30:00.000Z"
}
```

---

## Manejo de errores

### Usuario no encontrado (404)
```bash
curl http://localhost:3000/api/users/999
```

**Response:**
```json
{
  "message": "Usuario no encontrado"
}
```

### Email duplicado (409)
```bash
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"email":"email@existente.com"}'
```

**Response:**
```json
{
  "message": "El email ya está en uso"
}
```

---

## Próximamente

En versiones futuras se añadirán:
- `POST /api/auth/register` - Registro de usuarios
- `POST /api/auth/login` - Login con JWT
- `GET /api/users/me` - Perfil del usuario autenticado
- Rutas protegidas con JWT


## Integrar los servicios H5 de la web

Swagger UI está en `/docs/` y el contrato se descarga desde `/openapi.yaml`.
Para probar una ruta protegida, inicia sesión y pega el token en **Authorize**.

| Servicio | Diferencia que hay que tener en cuenta al conectarlo |
| --- | --- |
| Autenticación | El login real devuelve el JWT y `usuario`. Para recuperar la sesión, consulta `GET /api/users/me` con el JWT. Registro y edición devuelven un `Usuario` directamente. |
| Profesionales | El filtro «todos» de la web se traduce omitiendo `sector`. Omite también `precioMax` si la UI lo usa con valor 0 para indicar que no hay límite. Una página fuera de rango conserva su número y devuelve `data: []`. Con cero resultados, `totalPages` es 0. |
| Servicios de reserva | El catálogo de un profesional se obtiene de `GET /api/profesionales/{id}`, en el campo `servicios`. |
| Franjas disponibles | La API devuelve solo franjas libres con `inicio` y `fin` en UTC. El mock incluye franjas ocupadas y un booleano `ocupada`. |
| Crear y cancelar citas | La reserva admite `profesionalId`, `servicioId` e `inicio`. La API responde 400 si recibe `direccion` o `nota`. La cita nueva queda `PROGRAMADA` y tanto la creación como la cancelación devuelven una cita plana. |
| Mis citas | La API incluye `servicio` y `profesional`. La consulta sin filtro ordena por inicio descendente, y la de próximas solo incluye citas programadas. El cliente debe admitir también `COMPLETADA` en las respuestas. |
| Agenda y chat | Los datos simulados de la web sirven como referencia. Las operaciones etiquetadas como «Borrador» en el contrato están pendientes de implementación. |

Los fallos de validación devuelven `errors.formErrors` y `errors.fieldErrors`.
Los fallos operativos devuelven `message`. En listados paginados, los resultados
van en `data` y sus metadatos en `pagination` (`page`, `limit`, `total`, `totalPages`).
