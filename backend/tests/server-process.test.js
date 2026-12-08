// Starts the real server (src/server.js) in a child process, the way Docker
// runs it, and checks how it stops.
const { spawn } = require('child_process');
const path = require('path');
const net = require('net');
const { MongoMemoryServer } = require('mongodb-memory-server');

jest.setTimeout(30000);

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
});
afterAll(async () => {
  await mongod.stop();
});

// Ask the OS for a free port.
function freePort() {
  return new Promise((resolve) => {
    const probe = net.createServer().listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
}

// Runs the server and collects its JSON log lines.
async function startServer() {
  const port = await freePort();
  const child = spawn(process.execPath, [path.join(__dirname, '..', 'src', 'server.js')], {
    env: {
      ...process.env,
      NODE_ENV: 'production',
      LOG_LEVEL: 'info',
      PORT: String(port),
      MONGODB_URI: mongod.getUri(),
      ACCESS_TOKEN_SECRET: 'test-secret',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const logs = [];
  let buffer = '';
  child.stdout.on('data', (chunk) => {
    buffer += chunk;
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) if (line.trim()) logs.push(JSON.parse(line));
  });
  const exited = new Promise((resolve) => child.on('exit', (code) => resolve(code)));

  // Wait for the "listening" line.
  const deadline = Date.now() + 20000;
  while (!logs.some((line) => line.msg?.startsWith('API listening'))) {
    if (Date.now() > deadline) throw new Error('server did not start');
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  return { child, logs, exited, port };
}

describe('the server process', () => {
  it.each(['SIGTERM', 'SIGINT'])('shuts down cleanly on %s and exits 0', async (signal) => {
    const { child, logs, exited } = await startServer();

    child.kill(signal);

    expect(await exited).toBe(0);
    const messages = logs.map((line) => line.msg);
    expect(messages).toContain('Shutting down');
    expect(messages).toContain('Shutdown complete');
    expect(logs.find((line) => line.msg === 'Shutting down').reason).toBe(signal);
  });

  it('writes JSON logs in production', async () => {
    const { child, logs, exited } = await startServer();
    child.kill('SIGTERM');
    await exited;

    expect(logs[0]).toMatchObject({ level: 30, msg: 'Connected to MongoDB' });
  });
});
