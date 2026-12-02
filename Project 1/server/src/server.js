require('dotenv').config();
const app = require('./app');
const pool = require('./config/database');
const Sentry = require('@sentry/node');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await pool.query('SELECT NOW()');
    console.log('✅ Database connected');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(process.env.SENTRY_DSN ? '✅ Sentry server SDK configured' : '⚠️ SENTRY_DSN belum diatur');
    });
  } catch (error) {
    Sentry.captureException(error);
    await Sentry.flush(2000);
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

startServer();
