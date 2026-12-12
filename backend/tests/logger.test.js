const { createLogger } = require('../src/utils/logger');
const { captureLogs } = require('./log-capture');

describe('logger', () => {
  it('writes one JSON object per line, with level and message', () => {
    const { stream, lines } = captureLogs();
    const log = createLogger({ level: 'info', stream });

    log.info({ userId: 'abc' }, 'note created');

    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ level: 30, msg: 'note created', userId: 'abc' });
    expect(typeof lines[0].time).toBe('number');
  });

  it('drops messages below the level', () => {
    const { stream, lines } = captureLogs();
    const log = createLogger({ level: 'warn', stream });

    log.info('hidden');
    log.warn('shown');

    expect(lines.map((line) => line.msg)).toEqual(['shown']);
  });

  it('never writes passwords, cookies or auth headers', () => {
    const { stream, lines } = captureLogs();
    const log = createLogger({ level: 'info', stream });

    log.info({ password: 'hunter22', body: { password: 'hunter22' } }, 'login');
    log.info({ req: { headers: { cookie: 'token=abc', authorization: 'Bearer abc' } } }, 'request');

    const output = JSON.stringify(lines);
    expect(output).not.toContain('hunter22');
    expect(output).not.toContain('token=abc');
    expect(output).not.toContain('Bearer abc');
    expect(output).toContain('[redacted]');
  });

  it('is silent in tests by default', () => {
    expect(require('../src/utils/logger').level).toBe('silent');
  });
});
