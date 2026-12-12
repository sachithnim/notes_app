const Ajv2020 = require('ajv/dist/2020');
const addFormats = require('ajv-formats');
const { loadSpec } = require('../src/docs/openapi');

// Checks real responses against the response schemas in the OpenAPI spec.
// OpenAPI 3.1 schemas are JSON Schema 2020-12, so Ajv can check them once
// every $ref is replaced by what it points to.
async function createContract() {
  const { dereference } = await import('@readme/openapi-parser');
  const spec = await dereference(structuredClone(loadSpec()));
  const ajv = new Ajv2020({ allErrors: true, strict: false });
  addFormats(ajv);

  // expectToMatch(res, 'post', '/add-note'): the status must be documented
  // for that operation, and the body must fit its schema.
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
