/* Shop Pro — Express server: storefront, REST API and admin dashboard.
   Run: npm install && npm start   (defaults to http://localhost:3000) */
'use strict';

const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { open, rowToProduct, rowToCategory, DB_PATH } = require('./db');

const app = express();
const db = open();

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || 'shoppro2026';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(24).toString('hex');
const FREE_SHIPPING_OVER = 5000;
const FLAT_SHIPPING = 75;

app.use(express.json({ limit: '256kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

/* ------------------------------------------------------------------ helpers */
function productsAll() {
  return db.prepare('SELECT * FROM products ORDER BY rowid').all().map(rowToProduct);
}

function productOne(id) {
  const row = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  return row ? rowToProduct(row) : null;
}

function unitPrice(product, variantId) {
  const variant = (product.variants || []).find((v) => v.id === variantId);
  return product.price + (variant ? variant.delta || 0 : 0);
}

/** Prices a list of {id, qty, variant} lines against the database. */
function priceLines(items) {
  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error('Cart is empty');
    err.status = 400;
    throw err;
  }
  const lines = [];
  for (const item of items) {
    const product = productOne(item.id);
    if (!product) {
      const err = new Error(`Unknown product: ${item.id}`);
      err.status = 400;
      throw err;
    }
    const qty = Math.max(1, Math.min(99, parseInt(item.qty, 10) || 1));
    const unit = unitPrice(product, item.variant);
    lines.push({
      productId: product.id,
      name: { ar: product.name.ar, en: product.name.en },
      color: item.color || '',
      variant: item.variant || '',
      qty,
      unit,
      line: unit * qty,
      stock: product.stock
    });
  }
  const subtotal = lines.reduce((sum, l) => sum + l.line, 0);
  const shipping = subtotal >= FREE_SHIPPING_OVER ? 0 : FLAT_SHIPPING;
  return { lines, subtotal, shipping, total: subtotal + shipping };
}

/* ------------------------------------------------------------------ session */
function sign(value) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(value).digest('hex');
}

function isAdmin(req) {
  const raw = req.headers.cookie || '';
  const match = raw.match(/(?:^|;\s*)sp_admin=([^;]+)/);
  if (!match) return false;
  const [payload, signature] = decodeURIComponent(match[1]).split('.');
  if (!payload || !signature) return false;
  return sign(payload) === signature && Number(payload) > Date.now();
}

function requireAdmin(req, res, next) {
  if (!isAdmin(req)) return res.status(401).json({ error: 'Sign in required' });
  next();
}

/* --------------------------------------------------------------- storefront */
app.get('/api/catalog', (req, res) => {
  res.json({
    categories: db.prepare('SELECT * FROM categories ORDER BY position').all().map(rowToCategory),
    products: productsAll()
  });
});

app.get('/api/products', (req, res) => {
  const { category, q, min, max, sort } = req.query;
  let list = productsAll();
  if (category && category !== 'all') list = list.filter((p) => p.category === category);
  if (min) list = list.filter((p) => p.price >= Number(min));
  if (max) list = list.filter((p) => p.price <= Number(max));
  if (q) {
    const needle = String(q).toLowerCase();
    list = list.filter((p) =>
      [p.name.ar, p.name.en, p.brand, p.tagline.ar, p.tagline.en].join(' ').toLowerCase().includes(needle));
  }
  if (sort === 'priceAsc') list.sort((a, b) => a.price - b.price);
  else if (sort === 'priceDesc') list.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);
  else list.sort((a, b) => b.reviews * b.rating - a.reviews * a.rating);
  res.json({ count: list.length, products: list });
});

app.get('/api/products/:id', (req, res) => {
  const product = productOne(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ product });
});

app.post('/api/cart/quote', (req, res) => {
  try {
    res.json(priceLines(req.body && req.body.items));
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.post('/api/orders', (req, res) => {
  try {
    const body = req.body || {};
    const customer = body.customer || {};
    if (!customer.name || String(customer.name).trim().length < 3) {
      return res.status(400).json({ error: 'A full name is required' });
    }
    if (!/^(\+?20)?0?1[0125]\d{8}$/.test(String(customer.phone || '').replace(/[\s-]/g, ''))) {
      return res.status(400).json({ error: 'A valid Egyptian mobile number is required' });
    }
    if (!customer.city || !customer.address) {
      return res.status(400).json({ error: 'City and address are required' });
    }

    const priced = priceLines(body.items);

    // stock check before anything is written
    for (const line of priced.lines) {
      if (line.qty > line.stock) {
        return res.status(409).json({ error: `Not enough stock for ${line.name.en} (${line.stock} left)` });
      }
    }

    const reference = 'SP-' + Date.now().toString(36).toUpperCase().slice(-6) +
      crypto.randomInt(100, 999);
    const now = new Date().toISOString();

    const createOrder = db.transaction(() => {
      const info = db.prepare(`INSERT INTO orders
        (reference, name, phone, email, city, address, notes, payment, subtotal, shipping, total, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`)
        .run(reference, String(customer.name).trim(), String(customer.phone), customer.email || '',
          customer.city, customer.address, customer.notes || '', body.payment === 'card' ? 'card' : 'cod',
          priced.subtotal, priced.shipping, priced.total, now);

      const orderId = info.lastInsertRowid;
      const insertItem = db.prepare(`INSERT INTO order_items
        (order_id, product_id, name_ar, name_en, color, variant, qty, unit_price, line_total)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
      const decStock = db.prepare('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?');

      for (const line of priced.lines) {
        insertItem.run(orderId, line.productId, line.name.ar, line.name.en, line.color, line.variant,
          line.qty, line.unit, line.line);
        decStock.run(line.qty, line.productId);
      }
      return orderId;
    });

    const orderId = createOrder();
    res.status(201).json({
      reference,
      orderId,
      subtotal: priced.subtotal,
      shipping: priced.shipping,
      total: priced.total,
      status: 'new'
    });
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

app.get('/api/orders/:reference', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE reference = ?').get(req.params.reference);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(order.id);
  res.json({ order });
});

/* ------------------------------------------------------------------- admin */
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body || {};
  if (username !== ADMIN_USER || password !== ADMIN_PASS) {
    return res.status(401).json({ error: 'Wrong username or password' });
  }
  const payload = String(Date.now() + 1000 * 60 * 60 * 8); // 8 hours
  const token = encodeURIComponent(`${payload}.${sign(payload)}`);
  res.setHeader('Set-Cookie', `sp_admin=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 8}`);
  res.json({ ok: true, user: ADMIN_USER });
});

app.post('/api/admin/logout', (req, res) => {
  res.setHeader('Set-Cookie', 'sp_admin=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0');
  res.json({ ok: true });
});

app.get('/api/admin/session', (req, res) => {
  res.json({ signedIn: isAdmin(req), user: isAdmin(req) ? ADMIN_USER : null });
});

app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const orders = db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(total), 0) AS revenue FROM orders').get();
  const newOrders = db.prepare("SELECT COUNT(*) AS n FROM orders WHERE status = 'new'").get().n;
  const products = db.prepare('SELECT COUNT(*) AS n, COALESCE(SUM(stock), 0) AS units FROM products').get();
  const lowStock = db.prepare('SELECT COUNT(*) AS n FROM products WHERE stock <= 5').get().n;
  res.json({ orders: orders.n, revenue: orders.revenue, newOrders, products: products.n, units: products.units, lowStock });
});

app.get('/api/admin/orders', requireAdmin, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  const items = db.prepare('SELECT * FROM order_items').all();
  orders.forEach((order) => {
    order.items = items.filter((i) => i.order_id === order.id);
  });
  res.json({ count: orders.length, orders });
});

app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
  const allowed = ['new', 'processing', 'shipped', 'delivered', 'cancelled'];
  const status = String((req.body || {}).status || '');
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Unknown status' });
  const info = db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  if (!info.changes) return res.status(404).json({ error: 'Order not found' });
  res.json({ ok: true, id: Number(req.params.id), status });
});

app.get('/api/admin/products', requireAdmin, (req, res) => {
  res.json({ products: productsAll() });
});

app.patch('/api/admin/products/:id', requireAdmin, (req, res) => {
  const body = req.body || {};
  const product = productOne(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const stock = body.stock === undefined ? product.stock : Math.max(0, parseInt(body.stock, 10) || 0);
  const price = body.price === undefined ? product.price : Math.max(0, parseInt(body.price, 10) || 0);
  db.prepare('UPDATE products SET stock = ?, price = ? WHERE id = ?').run(stock, price, req.params.id);
  res.json({ ok: true, product: productOne(req.params.id) });
});

/* ------------------------------------------------------------------- static */
app.use('/admin', express.static(path.join(__dirname, '..', 'admin'), { extensions: ['html'] }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'], maxAge: '1h' }));

app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Shop Pro running on http://localhost:${PORT}`);
    console.log(`Admin dashboard: http://localhost:${PORT}/admin  (user: ${ADMIN_USER})`);
    console.log(`Database: ${DB_PATH}`);
  });
}

module.exports = app;
