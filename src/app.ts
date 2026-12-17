import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { errorHandler } from './middleware/error.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import citasRoutes from './modules/citas/citas.routes.js';
import profesionalesRoutes from './modules/profesionales/profesionales.routes.js';
import sectoresRoutes from './modules/sectores/sectores.routes.js';
import agendaRoutes from './modules/agenda/agenda.routes.js';
<<<<<<< HEAD
import conversacionesRoutes from './modules/conversaciones/conversaciones.routes.js';
=======
import serviciosRoutes from './modules/servicios/servicios.routes.js';
>>>>>>> 6490cede5505f9dd8249c3b4a8e82dcdb10d5369

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ ok: true }));

const openApiPath = fileURLToPath(new URL('../openapi.yaml', import.meta.url));

app.get('/openapi.yaml', (_req, res) => res.sendFile(openApiPath));
app.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(undefined, {
    customSiteTitle: 'ChapuZapp API',
    swaggerOptions: { url: '/openapi.yaml', validatorUrl: null },
  }),
);

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/citas', citasRoutes);
app.use('/api/profesionales/me/servicios', serviciosRoutes);
app.use('/api/profesionales/me', agendaRoutes);
app.use('/api/profesionales', profesionalesRoutes);
app.use('/api/sectores', sectoresRoutes);
app.use('/api/conversaciones', conversacionesRoutes);

app.use(errorHandler);

export default app;

