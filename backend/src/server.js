const mongoose = require('mongoose');
const app = require('./app');
const config = require('./config');
const logger = require('./utils/logger');

async function start() {
  await mongoose.connect(config.mongodbUri);
  logger.info('Connected to MongoDB');

  app.listen(config.port, () => {
    logger.info({ port: config.port }, `API listening on http://localhost:${config.port}`);
  });
}

start().catch((err) => {
  logger.fatal({ err }, 'Failed to start the server');
  process.exit(1);
});
