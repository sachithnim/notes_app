const { requestId } = require('../src/utils/request-id');

const fakeReq = (headers = {}) => ({ headers });
const fakeRes = () => {
  const headers = {};
  return { headers, setHeader: (name, value) => (headers[name] = value) };
};

describe('requestId', () => {
  it('makes a new UUID and sends it back in X-Request-Id', () => {
    const res = fakeRes();
    const id = requestId(fakeReq(), res);

    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(res.headers['X-Request-Id']).toBe(id);
  });

  it('gives every request a different ID', () => {
    expect(requestId(fakeReq(), fakeRes())).not.toBe(requestId(fakeReq(), fakeRes()));
  });

  it('keeps a valid ID sent by a proxy', () => {
    const res = fakeRes();
    const id = requestId(fakeReq({ 'x-request-id': 'abc-123.4:5' }), res);

    expect(id).toBe('abc-123.4:5');
    expect(res.headers['X-Request-Id']).toBe('abc-123.4:5');
  });

  it.each([
    ['newlines (log injection)', 'abc\nfake log line'],
    ['spaces', 'a b'],
    ['an empty value', ''],
    ['a very long value', 'a'.repeat(129)],
  ])('replaces an ID with %s', (label, bad) => {
    const id = requestId(fakeReq({ 'x-request-id': bad }), fakeRes());
    expect(id).not.toBe(bad);
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
  });
});
