process.env.JWT_SECRET = 'test-only-secret-with-enough-length';
process.env.CORS_ORIGIN = 'https://kopag-sigma.vercel.app,http://localhost:4200';
process.env.NODE_ENV = 'test';

jest.mock('../config/database', () => ({
  query: jest.fn(),
  connect: jest.fn(),
}));

jest.mock('@sentry/node', () => ({
  captureException: jest.fn(),
}));

const request = require('supertest');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const app = require('../app');

const ownerToken = jwt.sign(
  { id: 1, email: 'owner@example.com', role: 'OWNER' },
  process.env.JWT_SECRET
);

describe('Backend security and inventory validation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('adds HTTP security headers', async () => {
    const response = await request(app).get('/api/v1/health');

    expect(response.status).toBe(200);
    expect(response.headers['x-content-type-options']).toBe('nosniff');
    expect(response.headers['x-frame-options']).toBeDefined();
  });

  test('allows only configured browser origins', async () => {
    const response = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://kopag-sigma.vercel.app');

    expect(response.status).toBe(200);
    expect(response.headers['access-control-allow-origin']).toBe('https://kopag-sigma.vercel.app');
  });

  test('rejects an origin outside the CORS allowlist', async () => {
    const response = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://untrusted.example');

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  test('requires authentication for inventory endpoints', async () => {
    const response = await request(app).get('/api/v1/products');

    expect(response.status).toBe(401);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('accepts a valid numeric product ID', async () => {
    pool.query.mockResolvedValueOnce({
      rowCount: 1,
      rows: [{ id: 123, name: 'Beras' }],
    });

    const response = await request(app)
      .get('/api/v1/products/123')
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(response.status).toBe(200);
    expect(response.body.data.id).toBe(123);
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), ['123']);
  });

  test('rejects a non-numeric product ID before querying the database', async () => {
    const response = await request(app)
      .get('/api/v1/products/not-a-number')
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(response.status).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('passes search input as a parameter instead of SQL text', async () => {
    pool.query.mockResolvedValueOnce({ rowCount: 0, rows: [] });

    const response = await request(app)
      .get('/api/v1/products')
      .query({ search: "' OR 1=1 --" })
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(response.status).toBe(200);
    const [sql, values] = pool.query.mock.calls[0];
    expect(sql).toContain('p.name ILIKE $1');
    expect(sql).not.toContain("' OR 1=1 --");
    expect(values).toEqual(["%' OR 1=1 --%"]);
  });
});
