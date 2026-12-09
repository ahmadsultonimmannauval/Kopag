const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const Sentry = require('@sentry/node');
const pool = require('./config/database');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const reportRoutes = require('./routes/reportRoutes');
const monitoringRoutes = require('./routes/monitoringRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((value) => value.trim())
  .filter(Boolean);

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    // Allow non-browser clients (curl/Postman) and explicitly configured origins.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    const error = new Error('Origin tidak diizinkan oleh kebijakan CORS');
    error.status = 403;
    return callback(error);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Terlalu banyak request, coba lagi nanti' },
});
app.use('/api/', limiter);

// Liveness: confirms that the Node.js process is responding.
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
  });
});

// Readiness: confirms that the API can execute a query against PostgreSQL.
app.get('/api/v1/ready', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.status(200).json({
      success: true,
      message: 'Database connection is ready',
    });
  } catch (error) {
    Sentry.captureException(error, {
      tags: { component: 'kopag-database-readiness' },
    });
    return res.status(503).json({
      success: false,
      message: 'Database is not available',
    });
  }
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/monitoring', monitoringRoutes);
app.use('/api/v1', inventoryRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Endpoint tidak ditemukan' });
});

// Centralized error handler: report server-side failures to Sentry.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (!err.status || Number(err.status) >= 500) {
    Sentry.captureException(err, {
      tags: { component: 'kopag-api' },
      extra: { method: req.method, path: req.path },
    });
  }

  console.error(err);
  return res.status(err.status || 500).json({
    success: false,
    message: err.status && err.status < 500 ? err.message : 'Internal server error',
  });
});

module.exports = app;
