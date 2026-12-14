const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const mongoose = require('mongoose');
const config = require('./config');
const authRoutes = require('./routes/auth.routes');
const notesRoutes = require('./routes/notes.routes');
const profileRoutes = require('./routes/profile.routes');
const docsRoutes = require('./routes/docs.routes');
const aiRoutes = require('./routes/ai.routes');
const { notFound, errorHandler } = require('./middleware/error');
const { createHttpLogger } = require('./middleware/http-logger');
const { HEADER } = require('./utils/request-id');
const { createOriginCheck } = require('./middleware/origin-check');
const { apiLimiter } = require('./middleware/rate-limit');
const shutdownState = require('./utils/shutdown');

const app = express();

// So req.ip (used by the rate limiter) is the client's IP behind a proxy.
app.set('trust proxy', config.trustProxy);

// First, so every request, even one rejected later, gets an ID and a log line.
app.use(createHttpLogger());
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
// Only for a frontend on another origin in development; production goes through /api.
app.use(cors({ origin: config.clientUrl, credentials: true, exposedHeaders: [HEADER] }));
app.use(createOriginCheck([config.clientUrl]));
// no-store: pressing Back after logging out on a shared computer can't show the notes.
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/', (req, res) => {
  res.json({ data: 'Notes API is running' });
});

// For health checks; 503 while disconnected or shutting down.
app.get('/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  const healthy = dbUp && !shutdownState.isShuttingDown();
  const body = { status: healthy ? 'ok' : 'error', db: dbUp ? 'up' : 'down' };
  if (shutdownState.isShuttingDown()) body.shuttingDown = true;
  res
    .status(healthy ? 200 : 503)
    .set('Cache-Control', 'no-store')
    .json(body);
});

// After /health, so health checks are never limited.
app.use(apiLimiter);

app.use(authRoutes);
app.use(notesRoutes);
app.use(profileRoutes);
app.use(aiRoutes);
app.use(docsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
