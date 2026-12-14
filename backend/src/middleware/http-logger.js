const pinoHttp = require('pino-http');
const defaultLogger = require('../utils/logger');
const { requestId } = require('../utils/request-id');

// Search terms are the user's own words and don't belong in logs.
const pathOf = (req) => (req.originalUrl || req.url).split('?')[0];

function createHttpLogger(logger = defaultLogger) {
  return pinoHttp({
    logger,
    genReqId: requestId,
    customLogLevel(req, res, err) {
      if (err || res.statusCode >= 500) return 'error';
      if (res.statusCode >= 400) return 'warn';
      return 'info';
    },
    customSuccessMessage: (req, res) => `${req.method} ${pathOf(req)} ${res.statusCode}`,
    customErrorMessage: (req, res) => `${req.method} ${pathOf(req)} ${res.statusCode}`,
    // Health checks run every few seconds and would drown everything else.
    autoLogging: { ignore: (req) => pathOf(req) === '/health' },
    // No headers, so no cookies.
    serializers: {
      req: (req) => ({ id: req.id, method: req.method, path: pathOf(req.raw ?? req) }),
      res: (res) => ({ statusCode: res.statusCode }),
    },
  });
}

module.exports = { createHttpLogger };
