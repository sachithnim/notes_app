const express = require('express');
const swaggerUi = require('swagger-ui-express');
const { loadSpec } = require('../docs/openapi');

const router = express.Router();
const spec = loadSpec();

// The raw spec, for tools: client generators, Postman, linters.
router.get('/openapi.json', (req, res) => {
  res.json(spec);
});

// The page's files are linked relatively (./swagger-ui.css), so it must be
// served at /docs/. A relative redirect keeps the /api prefix when the API
// sits behind nginx or Vercel (/api/docs -> /api/docs/).
router.get('/docs', (req, res, next) => {
  if (req.originalUrl.split('?')[0].endsWith('/')) return next();
  return res.redirect(301, 'docs/');
});

// Interactive docs: every route with its parameters and answers, and a
// "Try it out" button that sends real requests (with the login cookie).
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
