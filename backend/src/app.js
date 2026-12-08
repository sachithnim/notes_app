const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const mongoose = require('mongoose');
const config = require('./config');
const authRoutes = require('./routes/auth.routes');
const notesRoutes = require('./routes/notes.routes');
const profileRoutes = require('./routes/profile.routes');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

// Needed so req.ip (used by the rate limiter) is the client's IP behind a proxy.
app.set('trust proxy', config.trustProxy);

app.use(helmet());
app.use(express.json({ limit: '100kb' }));
// Fills req.cookies; the login token travels in an httpOnly cookie.
app.use(cookieParser());
app.use(cors({ origin: config.clientUrl }));

app.get('/', (req, res) => {
  res.json({ data: 'Notes API is running' });
});

// Used by Docker and hosting platforms to check that the API can serve requests.
// readyState 1 means Mongoose is connected to MongoDB.
app.get('/health', (req, res) => {
  const dbUp = mongoose.connection.readyState === 1;
  res
    .status(dbUp ? 200 : 503)
    .set('Cache-Control', 'no-store')
    .json({ status: dbUp ? 'ok' : 'error', db: dbUp ? 'up' : 'down' });
});

app.use(authRoutes);
app.use(notesRoutes);
app.use(profileRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
