const fs = require('fs');
const path = require('path');
const YAML = require('yaml');
const { version } = require('../../package.json');

function loadSpec() {
  const spec = YAML.parse(fs.readFileSync(path.join(__dirname, 'openapi.yaml'), 'utf8'));
  spec.info.version = version;
  return spec;
}

module.exports = { loadSpec };
