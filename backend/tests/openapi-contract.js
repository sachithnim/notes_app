const Ajv2020 = require('ajv/dist/2020');
const addFormats = require('ajv-formats');
const { loadSpec } = require('../src/docs/openapi');

// OpenAPI 3.1 schemas are JSON Schema, so Ajv checks them once every $ref is resolved.
async function createContract() {
  const { dereference } = await import('@readme/openapi-parser');
  const spec = await dereference(structuredClone(loadSpec()));
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);

  return function expectToMatch(res, method, path) {
    const operation = spec.paths[path]?.[method];
    if (!operation) throw new Error(`${method.toUpperCase()} ${path} is not in the spec`);
    const documented = operation.responses[String(res.status)];
    if (!documented) {
      throw new Error(`${method.toUpperCase()} ${path} answered ${res.status}, which the spec doesn't list`);
    }
    const schema = documented.content?.['application/json']?.schema;
    if (!schema) return;
    const validate = ajv.compile(schema);
    if (!validate(res.body)) {
      throw new Error(
        `${method.toUpperCase()} ${path} ${res.status} doesn't match the spec:\n` +
          ajv.errorsText(validate.errors, { separator: '\n' }) +
          `\nbody: ${JSON.stringify(res.body)}`
      );
    }
  };
}

module.exports = { createContract };
