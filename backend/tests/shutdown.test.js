const http = require('http');
const express = require('express');
const { createLogger } = require('../src/utils/logger');
const { createShutdown, isShuttingDown, resetShutdownState } = require('../src/utils/shutdown');
const { captureLogs } = require('./log-capture');

// A real server on a random port, with a route that takes `ms` to answer.
// onFinish runs on the server side once a response has been sent.
async function startServer(onFinish = () => {}) {
  const app = express();
  app.get('/slow/:ms', (req, res) => {
    res.on('finish', () => onFinish(res.statusCode));
    const timer = setTimeout(() => res.json({ done: true }), Number(req.params.ms));
    // A request cut off by shutdown must not leave its timer running: Jest
    // would wait for it and force-exit the worker.
    res.on('close', () => clearTimeout(timer));
  });
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { server, port: server.address().port };
}

// A plain GET that resolves with the status, or rejects on a network error.
function get(port, path) {
  return new Promise((resolve, reject) => {
    http
      .get({ host: '127.0.0.1', port, path, agent: false }, (res) => {
        res.resume();
        res.on('end', () => resolve(res.statusCode));
      })
      .on('error', reject);
  });
}

function setup({ timeoutMs = 2000, closeDatabase } = {}) {
  const { stream, lines } = captureLogs();
  const events = [];
  const exit = jest.fn((code) => events.push(`exit ${code}`));
  const deps = {
    logger: createLogger({ level: 'info', stream }),
    timeoutMs,
    exit,
    closeDatabase:
      closeDatabase ??
      jest.fn(async () => {
        events.push('database closed');
      }),
  };
  return { deps, exit, events, lines };
}

afterEach(resetShutdownState);

describe('graceful shutdown', () => {
  it('lets a request in progress finish, then closes the database and exits 0', async () => {
    const { deps, events } = setup();
    const { server, port } = await startServer((status) => {
      events.push(`request finished ${status}`);
    });
    const shutdown = createShutdown({ server, ...deps });

    const slowRequest = get(port, '/slow/300');
    await new Promise((resolve) => setTimeout(resolve, 50)); // let it start
    await shutdown('SIGTERM');
    await slowRequest;

    expect(events).toEqual(['request finished 200', 'database closed', 'exit 0']);
  });

  it('refuses new connections once it has started', async () => {
    const { server, port } = await startServer();
    const { deps } = setup();
    const shutdown = createShutdown({ server, ...deps });

    const inFlight = get(port, '/slow/200');
    await new Promise((resolve) => setTimeout(resolve, 50));
    const done = shutdown('SIGTERM');

    await expect(get(port, '/slow/0')).rejects.toThrow(/ECONNREFUSED/);
    await inFlight;
    await done;
  });

  it('reports that it is shutting down, for /health', async () => {
    const { server } = await startServer();
    const { deps } = setup();
    const shutdown = createShutdown({ server, ...deps });

    expect(isShuttingDown()).toBe(false);
    const done = shutdown('SIGTERM');
    expect(isShuttingDown()).toBe(true);
    await done;
  });

  it('runs only once when called again', async () => {
    const { server } = await startServer();
    const { deps, exit } = setup();
    const shutdown = createShutdown({ server, ...deps });

    const first = shutdown('SIGTERM');
    const second = shutdown('SIGINT');
    await Promise.all([first, second]);

    expect(second).toBe(first);
    expect(exit).toHaveBeenCalledTimes(1);
    expect(deps.closeDatabase).toHaveBeenCalledTimes(1);
  });

  it('cuts off requests that outlast the timeout and exits 1', async () => {
    const { server, port } = await startServer();
    const { deps, exit, lines } = setup({ timeoutMs: 100 });
    const shutdown = createShutdown({ server, ...deps });

    const stuck = get(port, '/slow/5000').catch((err) => err.code);
    await new Promise((resolve) => setTimeout(resolve, 50));
    await shutdown('SIGTERM');

    expect(await stuck).toBe('ECONNRESET');
    expect(exit).toHaveBeenCalledWith(1);
    expect(lines.some((line) => line.msg.includes('did not finish in time'))).toBe(true);
  });

  it('exits 1 when the database will not close', async () => {
    const { server } = await startServer();
    const { deps, exit, lines } = setup({
      closeDatabase: jest.fn().mockRejectedValue(new Error('still busy')),
    });
    await createShutdown({ server, ...deps })('SIGTERM');

    expect(exit).toHaveBeenCalledWith(1);
    expect(lines.find((line) => line.level === 50).err.message).toBe('still busy');
  });

  it('keeps a crash\'s exit code', async () => {
    const { server } = await startServer();
    const { deps, exit } = setup();
    await createShutdown({ server, ...deps })('uncaughtException', 1);

    expect(exit).toHaveBeenCalledWith(1);
  });
});
