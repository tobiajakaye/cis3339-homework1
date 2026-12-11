const path = require('path');
const fs = require('fs');

// The single .env file lives at the project root.
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

const express = require('express');
const mongoose = require('mongoose');
const { connectWithRetry } = require('./config/db');
const { requireDatabase, notFound, errorHandler } = require('./middleware/errors');

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set. Add it to the .env file in the project root.');
  process.exit(1);
}

const app = express();
app.use(express.json());

// ---------- REST API ----------
const api = express.Router();
api.get('/health', (_req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});
api.use(requireDatabase);
api.use('/students', require('./routes/students'));
api.use('/courses', require('./routes/courses'));
api.use('/enrollments', require('./routes/enrollments'));
api.use(notFound);

app.use('/api', api);

// ---------- Vue production build ----------
const DIST_DIR = path.resolve(__dirname, '..', 'frontend', 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');

if (fs.existsSync(INDEX_HTML)) {
  app.use(express.static(DIST_DIR));
  // History-mode fallback: any GET that isn't a file returns index.html,
  // so refreshing /courses or /enrollments works.
  app.use((req, res, next) => {
    if ((req.method !== 'GET' && req.method !== 'HEAD') || path.extname(req.path)) return next();
    res.sendFile(INDEX_HTML);
  });
} else {
  console.warn('Frontend build not found. Run "npm run build" from the project root.');
  app.get('/', (_req, res) =>
    res.status(503).send('Frontend has not been built yet. Run "npm run build" and restart the server.')
  );
}

app.use(errorHandler);

const server = app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

connectWithRetry(MONGODB_URI);

function shutdown() {
  console.log('Shutting down...');
  server.close(() => mongoose.disconnect().finally(() => process.exit(0)));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
