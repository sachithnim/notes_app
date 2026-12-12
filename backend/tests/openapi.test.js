const { loadSpec } = require('../src/docs/openapi');
const { version } = require('../package.json');

// The parser is an ES module, so it is loaded with import().
const parser = () => import('@readme/openapi-parser');

describe('OpenAPI spec', () => {
  it('is a valid OpenAPI 3.1 document', async () => {
    const { validate } = await parser();
    const result = await validate(structuredClone(loadSpec()));

    // Shows the parser's explanation if it fails.
    expect(result.errors ?? []).toEqual([]);
    expect(result.valid).toBe(true);
  });

  it("carries the project's version", () => {
    expect(loadSpec().info.version).toBe(version);
  });
});
