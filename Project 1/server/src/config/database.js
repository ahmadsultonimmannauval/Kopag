const { Pool } = require('pg');
const Sentry = require('@sentry/node');

const readPositiveInteger = (name, fallback, maximum) => {
  const rawValue = process.env[name];
  if (rawValue === undefined || rawValue === '') return fallback;

  const parsedValue = Number(rawValue);
  if (!Number.isSafeInteger(parsedValue) || parsedValue < 1 || parsedValue > maximum) {
    console.warn(`⚠️ ${name} tidak valid; menggunakan nilai default ${fallback}`);
    return fallback;
  }

  return parsedValue;
};

const poolConfig = {
  connectionString: process.env.DATABASE_URL,
  max: readPositiveInteger('DB_POOL_MAX', 10, 50),
  idleTimeoutMillis: readPositiveInteger('DB_IDLE_TIMEOUT_MS', 30000, 300000),
  connectionTimeoutMillis: readPositiveInteger('DB_CONNECTION_TIMEOUT_MS', 10000, 60000),
  keepAlive: true,
  keepAliveInitialDelayMillis: 10000,
  application_name: 'kopag-api',
  ssl: process.env.NODE_ENV === 'production'
    ? { rejectUnauthorized: false }
    : false,
};

const pool = new Pool(poolConfig);

pool.on('connect', () => {
  console.log('✅ PostgreSQL pool opened a new connection');
});

pool.on('remove', () => {
  console.log('ℹ️ PostgreSQL pool connection released');
});

pool.on('error', (error) => {
  console.error('❌ Unexpected PostgreSQL pool error:', error.message);
  Sentry.captureException(error, {
    tags: { component: 'kopag-database-pool' },
  });
});

module.exports = pool;
