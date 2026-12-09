jest.mock('pg', () => ({
  Pool: jest.fn().mockImplementation((config) => ({
    config,
    on: jest.fn(),
    query: jest.fn(),
    end: jest.fn(),
  })),
}));

jest.mock('@sentry/node', () => ({
  captureException: jest.fn(),
}));

describe('PostgreSQL connection pool', () => {
  beforeEach(() => {
    jest.resetModules();
    process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/kopag_test';
    process.env.NODE_ENV = 'test';
    delete process.env.DB_POOL_MAX;
    delete process.env.DB_IDLE_TIMEOUT_MS;
    delete process.env.DB_CONNECTION_TIMEOUT_MS;
  });

  afterEach(() => {
    delete process.env.DATABASE_URL;
    delete process.env.NODE_ENV;
    delete process.env.DB_POOL_MAX;
    delete process.env.DB_IDLE_TIMEOUT_MS;
    delete process.env.DB_CONNECTION_TIMEOUT_MS;
  });

  test('uses safe default pool limits and keep-alive', () => {
    const { Pool } = require('pg');
    require('../config/database');

    expect(Pool).toHaveBeenCalledWith(expect.objectContaining({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      keepAlive: true,
      application_name: 'kopag-api',
      ssl: false,
    }));
  });

  test('accepts valid cloud pool settings from environment', () => {
    process.env.DB_POOL_MAX = '5';
    process.env.DB_IDLE_TIMEOUT_MS = '45000';
    process.env.DB_CONNECTION_TIMEOUT_MS = '15000';

    const { Pool } = require('pg');
    require('../config/database');

    expect(Pool).toHaveBeenCalledWith(expect.objectContaining({
      max: 5,
      idleTimeoutMillis: 45000,
      connectionTimeoutMillis: 15000,
    }));
  });

  test('falls back to defaults for invalid pool settings', () => {
    process.env.DB_POOL_MAX = '1000';
    process.env.DB_IDLE_TIMEOUT_MS = '-1';
    process.env.DB_CONNECTION_TIMEOUT_MS = 'abc';

    const { Pool } = require('pg');
    require('../config/database');

    expect(Pool).toHaveBeenCalledWith(expect.objectContaining({
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    }));
  });
});
