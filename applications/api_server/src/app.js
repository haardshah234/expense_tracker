import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

import { environment_config } from './config/environment_config.js';
import health_router from './routes/health.routes.js';

const app = express();

// Security middleware
app.use(helmet());

// Cross-origin resource sharing
app.use(
  cors({
    origin: environment_config.CLIENT_ORIGIN,
    credentials: true,
  }),
);

// Request body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// API routes
app.use('/api/v1/health', health_router);

export default app;
