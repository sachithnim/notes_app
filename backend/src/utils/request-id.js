const { randomUUID } = require('crypto');

const HEADER = 'X-Request-Id';
// Accept an ID from a proxy in front of us (Render and nginx can send one)
// so one request has the same ID everywhere. Anything else is replaced, so a
// client can't inject odd characters into the logs.
const VALID_ID = /^[\w.:-]{1,128}$/;

// Used as pino-http's genReqId: returns the request's ID and sends it back
// in the response, so a user can quote it in a bug report.
function requestId(req, res) {
  const incoming = req.get?.(HEADER) ?? req.headers[HEADER.toLowerCase()];
  const id = typeof incoming === 'string' && VALID_ID.test(incoming) ? incoming : randomUUID();
  res.setHeader(HEADER, id);
  return id;
}

module.exports = { requestId, HEADER };
