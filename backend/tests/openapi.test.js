const app = require('../src/app');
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

// Every "METHOD /path" Express serves, with :params written the OpenAPI
// way ({param}). Routers mounted with app.use() are walked too. The docs
// routes themselves aren't part of the API they describe.
function expressRoutes(stack = app.router.stack) {
  return stack.flatMap((layer) => {
    if (layer.route) {
      const path = layer.route.path.replace(/:(\w+)/g, '{$1}');
      return Object.keys(layer.route.methods).map((method) => `${method.toUpperCase()} ${path}`);
    }
    return layer.handle?.stack ? expressRoutes(layer.handle.stack) : [];
  });
}

const HTTP_METHODS = ['get', 'put', 'post', 'patch', 'delete'];
const specRoutes = () =>
  Object.entries(loadSpec().paths).flatMap(([path, item]) =>
    HTTP_METHODS.filter((method) => item[method]).map((method) => `${method.toUpperCase()} ${path}`)
  );

const isDocsRoute = (route) => / \/(docs|openapi\.json)/.test(route);

describe('OpenAPI spec and the Express routes', () => {
  it('describes every route the API serves', () => {
    const undocumented = expressRoutes()
      .filter((route) => !isDocsRoute(route))
      .filter((route) => !specRoutes().includes(route));
    expect(undocumented).toEqual([]);
  });

  it('describes no route that does not exist', () => {
    const served = expressRoutes();
    const missing = specRoutes().filter((route) => !served.includes(route));
    expect(missing).toEqual([]);
  });

  it('gives every operation a unique operationId, a summary and a tag', () => {
    const operations = Object.values(loadSpec().paths).flatMap((item) =>
      HTTP_METHODS.filter((method) => item[method]).map((method) => item[method])
    );
    const ids = operations.map((op) => op.operationId);

    expect(new Set(ids).size).toBe(ids.length);
    for (const op of operations) {
      expect(op.summary).toBeTruthy();
      expect(op.tags).toHaveLength(1);
    }
  });
});
