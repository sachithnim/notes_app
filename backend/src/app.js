const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const authRoutes = require('./routes/auth.routes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(cors({ origin: config.clientUrl }));

app.get('/', (req, res) => {
  res.json({ data: 'Notes API is running' });
});

app.use(authRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
