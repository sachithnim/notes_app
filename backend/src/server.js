const mongoose = require('mongoose');
const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');
const { createShutdown } = require('./utils/shutdown');
const { applyServerTimeouts } = require('./utils/http-server');
const { registerProcessHandlers } = require('./utils/process-handlers');

async function start() {
  await mongoose.connect(config.mongodbUri);
  logger.info('Connected to MongoDB');

  const server = app.listen(config.port, () => {
    logger.info({ port: config.port }, `API listening on http://localhost:${config.port}`);
  });
  applyServerTimeouts(server, config.keepAliveTimeoutMs);

  const shutdown = createShutdown({
    server,
    logger,
    timeoutMs: config.shutdownTimeoutMs,
    closeDatabase: () => mongoose.disconnect(),
  });
  registerProcessHandlers({ logger, shutdown });
}

start().catch((err) => {
  logger.fatal({ err }, 'Failed to start the server');
  process.exit(1);
});
