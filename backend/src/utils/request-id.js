const { randomUUID } = require('crypto');

const HEADER = 'X-Request-Id';
// Keep a proxy's ID (Render, nginx); replace anything else so clients can't inject odd log text.
const VALID_ID = /^[\w.:-]{1,128}$/;

function requestId(req, res) {
  const incoming = req.get?.(HEADER) ?? req.headers[HEADER.toLowerCase()];
  const id = typeof incoming === 'string' && VALID_ID.test(incoming) ? incoming : randomUUID();
  res.setHeader(HEADER, id);
  return id;
}

module.exports = { requestId, HEADER };
