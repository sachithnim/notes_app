const { Writable } = require('stream');

// A stream that keeps every JSON log line pino writes, for assertions.
function captureLogs() {
  const lines = [];
  const stream = new Writable({
    write(chunk, encoding, callback) {
      for (const line of chunk.toString().split('\n')) {
        if (line.trim()) lines.push(JSON.parse(line));
      }
      callback();
    },
  });
  return { stream, lines };
}

module.exports = { captureLogs };
