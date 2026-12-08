const mongoose = require('mongoose');
const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { createShutdown } = require('./utils/shutdown');

async function start() {
  await mongoose.connect(config.mongodbUri);
  logger.info('Connected to MongoDB');

  const server = app.listen(config.port, () => {
    logger.info({ port: config.port }, `API listening on http://localhost:${config.port}`);
  });

  const shutdown = createShutdown({
    server,
    logger,
    timeoutMs: config.shutdownTimeoutMs,
    closeDatabase: () => mongoose.disconnect(),
  });
  // SIGTERM: Docker, Render and most hosts on stop or deploy. SIGINT: Ctrl+C.
  process.once('SIGTERM', () => shutdown('SIGTERM'));
  process.once('SIGINT', () => shutdown('SIGINT'));
}

start().catch((err) => {
  logger.fatal({ err }, 'Failed to start the server');
  process.exit(1);
});
