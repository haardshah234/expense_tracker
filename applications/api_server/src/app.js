import express from 'express';
import helmet from 'helmet';
import cors from 'cors';

import { environment_config } from './config/environment_config.js';
import health_router from './routes/health.routes.js';
import not_found_handler from './middleware/not_found_handler.js';
import error_handler from './middleware/error_handler.js';
import auth_router from './routes/auth.routes.js';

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
app.use('/api/v1/auth', auth_router);

// Handle unmatched routes
app.use(not_found_handler);

// Centralized error handling
app.use(error_handler);

export default app;