import { createServer } from 'node:http';

import app from './app.js';
import { environment_config } from './config/environment_config.js';
import {
  connect_to_database,
  disconnect_from_database,
} from './config/database_config.js';

const server = createServer(app);

let is_shutting_down = false;
let is_database_connected = false;

const start_server = async () => {
  try {
    await connect_to_database();
    is_database_connected = true;

    await new Promise((resolve, reject) => {
      server.once('error', reject);

      server.listen(environment_config.PORT, () => {
        server.off('error', reject);
        resolve();
      });
    });

    console.info(
      `API server listening on port ${environment_config.PORT} (${environment_config.NODE_ENV}).`,
    );
  } catch (error) {
    console.error('Failed to start API server:', error.message);

    if (is_database_connected) {
      try {
        await disconnect_from_database();
      } catch (disconnect_error) {
        console.error(
          'Database cleanup failed:',
          disconnect_error.message,
        );
      }
    }

    process.exit(1);
  }
};

const shutdown_server = (signal) => {
  if (is_shutting_down) {
    return;
  }

  is_shutting_down = true;

  console.info(`${signal} received. Shutting down API server...`);

  server.close(async (error) => {
    if (error) {
      console.error('HTTP server shutdown failed:', error.message);
      process.exitCode = 1;
    }

    try {
      if (is_database_connected) {
        await disconnect_from_database();
        is_database_connected = false;
      }
    } catch (disconnect_error) {
      console.error(
        'Database shutdown failed:',
        disconnect_error.message,
      );

      process.exitCode = 1;
    }

    console.info('API server shutdown complete.');
  });
};

process.once('SIGINT', () => shutdown_server('SIGINT'));
process.once('SIGTERM', () => shutdown_server('SIGTERM'));

await start_server();
