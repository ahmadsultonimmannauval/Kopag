require('dotenv').config();
const app = require('./app');
const pool = require('./config/database');
const Sentry = require('@sentry/node');

const PORT = process.env.PORT || 5000;
let httpServer;
let isShuttingDown = false;

const shutdown = async (signal) => {
  if (isShuttingDown) return;
  isShuttingDown = true;
  console.log(`ℹ️ ${signal} received; shutting down Kopag API`);

  const forceShutdown = setTimeout(() => {
    console.error('❌ Graceful shutdown timed out');
    process.exit(1);
  }, 10000);
  forceShutdown.unref();

  try {
    if (httpServer) {
      await new Promise((resolve, reject) => {
        httpServer.close((error) => (error ? reject(error) : resolve()));
      });
    }
    await pool.end();
    await Sentry.flush(2000);
    clearTimeout(forceShutdown);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during graceful shutdown:', error.message);
    await Sentry.flush(2000);
    process.exit(1);
  }
};

const startServer = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('✅ Database connected');

    httpServer = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(process.env.SENTRY_DSN ? '✅ Sentry server SDK configured' : '⚠️ SENTRY_DSN belum diatur');
    });
  } catch (error) {
    Sentry.captureException(error);
    await Sentry.flush(2000);
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));

startServer();
