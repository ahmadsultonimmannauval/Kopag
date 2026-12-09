const express = require('express');
const pool = require('../config/database');
const { authenticate, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();
router.use(authenticate);

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

const productStatusSql = `CASE
  WHEN expired_date <= (NOW() AT TIME ZONE 'Asia/Jakarta')::date THEN 'EXPIRED'
  WHEN expired_date <= (NOW() AT TIME ZONE 'Asia/Jakarta')::date + 30 THEN 'MENDEKATI_EXPIRED'
  ELSE 'LAYAK_JUAL'
END`;

const positiveId = (value) => /^\\d+$/.test(String(value)) && Number(value) > 0;
const positiveNumber = (value) => Number.isSafeInteger(Number(value)) && Number(value) > 0;

// Categories
router.get('/categories', asyncHandler(async (req, res) => {
  const result = await pool.query(
    'SELECT id, name, created_at, updated_at FROM categories ORDER BY name ASC'
  );
  res.json({ success: true, data: result.rows });
}));

router.post('/categories', authorize('OWNER'), asyncHandler(async (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name || name.length > 120) {
    return res.status(400).json({ success: false, message: 'Nama kategori wajib diisi (maksimal 120 karakter)' });
  }
  const result = await pool.query(
    'INSERT INTO categories (name) VALUES ($1) RETURNING id, name, created_at, updated_at',
    [name]
  );
  res.status(201).json({ success: true, data: result.rows[0] });
}));

router.put('/categories/:id', authorize('OWNER'), asyncHandler(async (req, res) => {
  if (!positiveId(req.params.id)) return res.status(400).json({ success: false, message: 'ID kategori tidak valid' });
  const name = String(req.body.name || '').trim();
  if (!name || name.length > 120) return res.status(400).json({ success: false, message: 'Nama kategori wajib diisi' });
  const result = await pool.query(
    'UPDATE categories SET name = $1, updated_at = NOW() WHERE id = $2 RETURNING id, name, created_at, updated_at',
    [name, req.params.id]
  );
  if (!result.rowCount) return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
  res.json({ success: true, data: result.rows[0] });
}));

router.delete('/categories/:id', authorize('OWNER'), asyncHandler(async (req, res) => {
  if (!positiveId(req.params.id)) return res.status(400).json({ success: false, message: 'ID kategori tidak valid' });
  const result = await pool.query('DELETE FROM categories WHERE id = $1 RETURNING id', [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
  res.json({ success: true, message: 'Kategori berhasil dihapus' });
}));

// Products
router.get('/products', asyncHandler(async (req, res) => {
  const values = [];
  const conditions = [];
  if (req.query.search) {
    values.push(`%${String(req.query.search).trim()}%`);
    conditions.push(`p.name ILIKE $${values.length}`);
  }
  if (req.query.category_id && positiveId(req.query.category_id)) {
    values.push(Number(req.query.category_id));
    conditions.push(`p.category_id = $${values.length}`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await pool.query(
    `SELECT p.id, p.name, p.category_id, c.name AS category_name,
      p.description, p.stock, p.unit, p.production_date, p.expired_date,
      ${productStatusSql} AS status, p.image_url, p.created_at, p.updated_at
     FROM products p LEFT JOIN categories c ON c.id = p.category_id
     ${where} ORDER BY p.expired_date ASC, p.name ASC`,
    values
  );
  const rows = req.query.status
    ? result.rows.filter((item) => item.status === String(req.query.status).toUpperCase())
    : result.rows;
  res.json({ success: true, data: rows });
}));

router.get('/products/:id', asyncHandler(async (req, res) => {
  if (!positiveId(req.params.id)) return res.status(400).json({ success: false, message: 'ID produk tidak valid' });
  const result = await pool.query(
    `SELECT p.id, p.name, p.category_id, c.name AS category_name,
      p.description, p.stock, p.unit, p.production_date, p.expired_date,
      ${productStatusSql} AS status, p.image_url, p.created_at, p.updated_at
     FROM products p LEFT JOIN categories c ON c.id = p.category_id WHERE p.id = $1`,
    [req.params.id]
  );
  if (!result.rowCount) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
  res.json({ success: true, data: result.rows[0] });
}));

router.post('/products', authorize('OWNER'), asyncHandler(async (req, res) => {
  const { name, category_id, description, stock = 0, unit = 'pcs', production_date, expired_date } = req.body;
  if (!String(name || '').trim() || !production_date || !expired_date || !unit) {
    return res.status(400).json({ success: false, message: 'Nama, satuan, tanggal produksi, dan tanggal kedaluwarsa wajib diisi' });
  }
  if (!positiveNumber(Number(stock) || 0) && Number(stock) !== 0) {
    return res.status(400).json({ success: false, message: 'Stok harus berupa angka nol atau lebih' });
  }
  if (Number(stock) < 0 || !Number.isSafeInteger(Number(stock))) {
    return res.status(400).json({ success: false, message: 'Stok harus berupa bilangan bulat nol atau lebih' });
  }
  if (new Date(expired_date) <= new Date(production_date)) {
    return res.status(400).json({ success: false, message: 'Tanggal kedaluwarsa harus setelah tanggal produksi' });
  }
  const result = await pool.query(
    `INSERT INTO products (name, category_id, description, stock, unit, production_date, expired_date)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, name, category_id, description, stock, unit, production_date, expired_date, ${productStatusSql} AS status`,
    [String(name).trim(), category_id || null, description || null, Number(stock), String(unit).trim(), production_date, expired_date]
  );
  res.status(201).json({ success: true, data: result.rows[0] });
}));

router.put('/products/:id', authorize('OWNER'), asyncHandler(async (req, res) => {
  if (!positiveId(req.params.id)) return res.status(400).json({ success: false, message: 'ID produk tidak valid' });
  const allowed = ['name', 'category_id', 'description', 'stock', 'unit', 'production_date', 'expired_date'];
  const values = [];
  const sets = [];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      if (key === 'stock' && (!Number.isSafeInteger(Number(req.body[key])) || Number(req.body[key]) < 0)) {
        return res.status(400).json({ success: false, message: 'Stok harus berupa bilangan bulat nol atau lebih' });
      }
      values.push(req.body[key] === '' ? null : req.body[key]);
      sets.push(`${key} = $${values.length}`);
    }
  }
  if (!sets.length) return res.status(400).json({ success: false, message: 'Tidak ada data yang diubah' });
  values.push(req.params.id);
  const result = await pool.query(
    `UPDATE products SET ${sets.join(', ')}, updated_at = NOW() WHERE id = $${values.length}
     RETURNING id, name, category_id, description, stock, unit, production_date, expired_date, ${productStatusSql} AS status`,
    values
  );
  if (!result.rowCount) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
  res.json({ success: true, data: result.rows[0] });
}));

router.delete('/products/:id', authorize('OWNER'), asyncHandler(async (req, res) => {
  if (!positiveId(req.params.id)) return res.status(400).json({ success: false, message: 'ID produk tidak valid' });
  const result = await pool.query('DELETE FROM products WHERE id = $1 RETURNING id', [req.params.id]);
  if (!result.rowCount) return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
  res.json({ success: true, message: 'Produk berhasil dihapus' });
}));

// Stock movements: update stock and insert the audit row atomically.
const createStockMovement = (type) => asyncHandler(async (req, res) => {
  const productId = Number(req.body.product_id);
  const quantity = Number(req.body.quantity);
  const notes = String(req.body.notes || '').trim();
  if (!positiveNumber(productId) || !positiveNumber(quantity)) {
    return res.status(400).json({ success: false, message: 'Produk dan jumlah harus berupa bilangan bulat positif' });
  }
  if (!Number.isSafeInteger(productId) || !Number.isSafeInteger(quantity)) {
    return res.status(400).json({ success: false, message: 'Produk dan jumlah harus berupa bilangan bulat positif' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const product = await client.query(
      `SELECT id, stock, ${productStatusSql} AS status FROM products WHERE id = $1 FOR UPDATE`,
      [productId]
    );
    if (!product.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ success: false, message: 'Produk tidak ditemukan' });
    }
    if (type === 'OUT' && product.rows[0].status === 'EXPIRED') {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Produk kedaluwarsa tidak dapat dikeluarkan' });
    }
    if (type === 'OUT' && Number(product.rows[0].stock) < quantity) {
      await client.query('ROLLBACK');
      return res.status(400).json({ success: false, message: 'Stok tidak mencukupi' });
    }
    const operator = type === 'IN' ? '+' : '-';
    await client.query(`UPDATE products SET stock = stock ${operator} $1, updated_at = NOW() WHERE id = $2`, [quantity, productId]);
    const movement = await client.query(
      `INSERT INTO stock_transactions (product_id, type, quantity, description, created_by)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, product_id, type, quantity, description, created_at`,
      [productId, type, quantity, notes || null, req.user.id]
    );
    await client.query('COMMIT');
    res.status(201).json({ success: true, data: movement.rows[0] });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

router.post('/transactions/stock-in', createStockMovement('IN'));
router.post('/transactions/stock-out', createStockMovement('OUT'));

router.get('/transactions', asyncHandler(async (req, res) => {
  const values = [];
  const conditions = [];
  if (req.query.type && ['IN', 'OUT'].includes(String(req.query.type).toUpperCase())) {
    values.push(String(req.query.type).toUpperCase());
    conditions.push(`t.type = $${values.length}`);
  }
  if (req.query.product_id && positiveId(req.query.product_id)) {
    values.push(Number(req.query.product_id));
    conditions.push(`t.product_id = $${values.length}`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const result = await pool.query(
    `SELECT t.id, t.product_id, p.name AS product_name, t.type, t.quantity,
      t.description, u.full_name AS performed_by_name, t.created_at
     FROM stock_transactions t
     JOIN products p ON p.id = t.product_id
     LEFT JOIN users u ON u.id = t.created_by
     ${where} ORDER BY t.created_at DESC LIMIT 200`,
    values
  );
  res.json({ success: true, data: result.rows });
}));

router.get('/expired', asyncHandler(async (req, res) => {
  const result = await pool.query(
    `SELECT p.id, p.name, p.stock, p.unit, p.expired_date, c.name AS category_name,
      ${productStatusSql} AS status
     FROM products p LEFT JOIN categories c ON c.id = p.category_id
     WHERE p.expired_date <= (NOW() AT TIME ZONE 'Asia/Jakarta')::date + 30
     ORDER BY p.expired_date ASC`
  );
  res.json({ success: true, data: result.rows });
}));

module.exports = router;
