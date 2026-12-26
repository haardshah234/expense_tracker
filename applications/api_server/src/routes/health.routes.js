import { Router } from 'express';
import mongoose from 'mongoose';

const health_router = Router();

health_router.get('/', (request, response) => {
  const database_connected = mongoose.connection.readyState === 1;

  response.status(database_connected ? 200 : 503).json({
    success: database_connected,
    message: database_connected
      ? 'API and database are operational.'
      : 'API is running, but database is unavailable.',
    data: {
      api_status: 'operational',
      database_status: database_connected ? 'connected' : 'disconnected',
    },
  });
});

export default health_router;
