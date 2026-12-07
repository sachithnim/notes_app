const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const authRoutes = require('./routes/auth.routes');
const notesRoutes = require('./routes/notes.routes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

// Needed so req.ip (used by the rate limiter) is the client's IP behind a proxy.
app.set('trust proxy', config.trustProxy);

app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(cors({ origin: config.clientUrl }));

app.get('/', (req, res) => {
  res.json({ data: 'Notes API is running' });
});

app.use(authRoutes);
app.use(notesRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
