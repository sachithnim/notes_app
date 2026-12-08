const { EventEmitter } = require('events');
const { createLogger } = require('../src/utils/logger');
const { registerProcessHandlers } = require('../src/utils/process-handlers');
const { captureLogs } = require('./log-capture');

function setup() {
  const proc = new EventEmitter();
  const { stream, lines } = captureLogs();
  const shutdown = jest.fn();
  registerProcessHandlers({ proc, logger: createLogger({ level: 'info', stream }), shutdown });
  return { proc, shutdown, lines };
}

describe('registerProcessHandlers', () => {
  it.each(['SIGTERM', 'SIGINT'])('shuts down with code 0 on %s', (signal) => {
    const { proc, shutdown } = setup();
    proc.emit(signal);
    expect(shutdown).toHaveBeenCalledWith(signal);
  });

  it('logs an unhandled rejection as fatal and shuts down with code 1', () => {
    const { proc, shutdown, lines } = setup();
    proc.emit('unhandledRejection', new Error('forgot to await'));

    expect(lines[0]).toMatchObject({ level: 60, msg: 'Unhandled promise rejection' });
    expect(lines[0].err.message).toBe('forgot to await');
    expect(shutdown).toHaveBeenCalledWith('unhandledRejection', 1);
  });

  it('logs an uncaught exception as fatal and shuts down with code 1', () => {
    const { proc, shutdown, lines } = setup();
    proc.emit('uncaughtException', new TypeError('x is undefined'));

    expect(lines[0]).toMatchObject({ level: 60, msg: 'Uncaught exception' });
    expect(lines[0].err.type).toBe('TypeError');
    expect(shutdown).toHaveBeenCalledWith('uncaughtException', 1);
  });
});
