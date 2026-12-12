const pino = require('pino');
const config = require('../config');

// Never write secrets to the logs: the login cookie, auth headers, and any
// password in a logged object.
const REDACT_PATHS = [
  'req.headers.cookie',
  'req.headers.authorization',
  'res.headers["set-cookie"]',
  'password',
  '*.password',
  'currentPassword',
  'newPassword',
];

// One logger for the whole API. createLogger is exported so tests can send
// the output to a stream they read.
function createLogger({ level = config.logLevel, pretty = config.logPretty, stream } = {}) {
  const options = {
    level,
    redact: { paths: REDACT_PATHS, censor: '[redacted]' },
  };
  if (pretty && !stream) {
    options.transport = {
      target: 'pino-pretty',
      options: { translateTime: 'HH:MM:ss', ignore: 'pid,hostname' },
    };
  }
  return stream ? pino(options, stream) : pino(options);
}

const logger = createLogger();

module.exports = logger;
module.exports.createLogger = createLogger;
