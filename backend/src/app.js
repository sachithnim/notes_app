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

// Needed so req.ip (used by the rate limiter) is the client's IP behind a proxy.
app.set('trust proxy', config.trustProxy);

// First, so every request, even one rejected later, gets an ID and a log line.
app.use(createHttpLogger());
app.use(helmet());
app.use(express.json({ limit: '100kb' }));
// Fills req.cookies; the login token travels in an httpOnly cookie.
app.use(cookieParser());
// In production the frontend calls the API through its own domain (/api
// proxy), so CORS isn't involved. This is for a frontend on another origin in
// development: credentials: true lets the browser send the login cookie,
// and only CLIENT_URL may do so.
// exposedHeaders lets that frontend read the request ID from responses.
app.use(cors({ origin: config.clientUrl, credentials: true, exposedHeaders: [HEADER] }));
// After CORS, so preflight requests are answered first.
app.use(createOriginCheck([config.clientUrl]));
// API responses hold private data (notes, the user's name and email).
// no-store: no browser cache or proxy keeps a copy, so pressing Back after
// logging out on a shared computer doesn't show the notes again.
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/', (req, res) => {
  res.json({ data: 'Notes API is running' });
});

// Used by Docker and hosting platforms to check that the API can serve requests.
// readyState 1 means Mongoose is connected to MongoDB.
// While shutting down it reports 503 too, so traffic goes elsewhere.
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

// After /health, so Docker's and the host's health checks are never limited.
app.use(apiLimiter);

app.use(authRoutes);
app.use(notesRoutes);
app.use(profileRoutes);
app.use(aiRoutes);
// API documentation: /docs (interactive) and /openapi.json.
app.use(docsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
