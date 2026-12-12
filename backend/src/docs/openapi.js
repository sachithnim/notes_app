const fs = require('fs');
const path = require('path');
const YAML = require('yaml');
const { version } = require('../../package.json');

// The OpenAPI description of the API, written by hand in openapi.yaml.
// tests/openapi.test.js checks that it is valid and lists every route.
function loadSpec() {
  const spec = YAML.parse(fs.readFileSync(path.join(__dirname, 'openapi.yaml'), 'utf8'));
  // One version number for the whole project (release-please bumps it).
  spec.info.version = version;
  return spec;
}

module.exports = { loadSpec };
