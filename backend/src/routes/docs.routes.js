const express = require('express');
const swaggerUi = require('swagger-ui-express');
const { loadSpec } = require('../docs/openapi');

const router = express.Router();
const spec = loadSpec();

router.get('/openapi.json', (req, res) => {
  res.json(spec);
});

// Swagger UI's files are linked relatively, so it must be served at /docs/.
router.get('/docs', (req, res, next) => {
  if (req.originalUrl.split('?')[0].endsWith('/')) return next();
  return res.redirect(301, 'docs/');
});

router.use(
  '/docs',
  swaggerUi.serve,
  swaggerUi.setup(spec, {
    customSiteTitle: 'Notes API docs',
    swaggerOptions: {
      tryItOutEnabled: true,
      displayRequestDuration: true,
      defaultModelsExpandDepth: 0,
    },
  })
);

module.exports = router;
