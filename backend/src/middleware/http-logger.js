const pinoHttp = require('pino-http');
const defaultLogger = require('../utils/logger');
const { requestId } = require('../utils/request-id');

// The path without the query string: search terms are the user's own words
// and don't belong in logs.
const pathOf = (req) => (req.originalUrl || req.url).split('?')[0];

// One log line per finished request: method, path, status and duration,
// tagged with the request ID. Also gives each request req.log, a logger
// that adds that ID to anything the handler logs.
function createHttpLogger(logger = defaultLogger) {
  return pinoHttp({
    logger,
    genReqId: requestId,
    // 5xx are our bugs, 4xx are usually the client's, the rest is routine.
    customLogLevel(req, res, err) {
      if (err || res.statusCode >= 500) return 'error';
      if (res.statusCode >= 400) return 'warn';
      return 'info';
    },
    customSuccessMessage: (req, res) => `${req.method} ${pathOf(req)} ${res.statusCode}`,
    customErrorMessage: (req, res) => `${req.method} ${pathOf(req)} ${res.statusCode}`,
    // Docker and the host check /health every few seconds; logging each check
    // would drown everything else.
    autoLogging: { ignore: (req) => pathOf(req) === '/health' },
    // Keep request logs short and free of headers (and so of cookies).
    serializers: {
      req: (req) => ({ id: req.id, method: req.method, path: pathOf(req.raw ?? req) }),
      res: (res) => ({ statusCode: res.statusCode }),
    },
  });
}

module.exports = { createHttpLogger };
