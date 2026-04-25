import app from './app.js';
import env from './config/env.js';
import { closeDatabasePool, testDatabaseConnection } from './config/db.js';

const startServer = async () => {
  const databaseStatus = await testDatabaseConnection();

  if (!databaseStatus.success) {
    console.error(`Startup aborted: ${databaseStatus.message}`);
    console.error(databaseStatus.error?.message || 'Unknown database error.');
    process.exit(1);
  }

  console.log(databaseStatus.message);

  const server = app.listen(env.port, () => {
    console.log(
      `EPOS backend server is running on port ${env.port} in ${env.nodeEnv} mode.`,
    );
  });

  const shutdown = async (signal) => {
    console.log(`${signal} received. Shutting down gracefully...`);

    server.close(async () => {
      await closeDatabasePool();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
};

startServer().catch((error) => {
  console.error('Unexpected startup error:', error.message);
  process.exit(1);
});
