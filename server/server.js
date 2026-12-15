/* Shop Pro — Express server: storefront, REST API and admin dashboard.
   Run: npm install && npm start   (defaults to http://localhost:3000)
   Data lives in Postgres (DATABASE_URL); local dev without it uses in-memory Postgres. */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const { init, query, getPool, rowToProduct, rowToCategory, USE_MEMORY } = require('./db');

const app = express();

const PORT = Number(process.env.PORT) || 3000;
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || '';   // set it in the environment; there is no default
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(24).toString('hex');
const NTFY_TOPIC = process.env.NTFY_TOPIC || '';      // push topic for new-order alerts (ntfy.sh)
const PUBLIC_URL = (process.env.PUBLIC_URL || '').replace(/\/$/, '');
const FREE_SHIPPING_OVER = 5000;
const FLAT_SHIPPING = 75;

app.set('trust proxy', 1);
app.use(express.json({ limit: '256kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  next();
});

/* ------------------------------------------------------------------ helpers */
async function productsAll() {
  const { rows } = await query('SELECT * FROM products ORDER BY id');
  return rows.map(rowToProduct);
}

async function productOne(id) {
  const { rows } = await query('SELECT * FROM products WHERE id = $1', [id]);
  return rows.length ? rowToProduct(rows[0]) : null;
}

function unitPrice(product, variantId) {
  const variant = (product.variants || []).find((v) => v.id === variantId);
  return product.price + (variant ? variant.delta || 0 : 0);
}

/** Prices a list of {id, qty, variant} lines against the database. */
async function priceLines(items) {
  if (!Array.isArray(items) || items.length === 0) {
    const err = new Error('Cart is empty');
    err.status = 400;
    throw err;
  }
  const lines = [];
  for (const item of items) {
    const product = await productOne(item.id);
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

/** Sends a push alert for a new order. Deliberately carries no customer details:
    the ntfy relay is a public service, so only the reference and the money travel. */
async function notifyNewOrder(order) {
  if (!NTFY_TOPIC) return;
  const lines = [
    'New order ' + order.reference,
    'Items: ' + order.itemCount,
    'Total: ' + Number(order.total).toLocaleString('en-US') + ' EGP',
    order.payment === 'card' ? 'Payment: card' : 'Payment: cash on delivery'
  ];
  try {
    const res = await fetch('https://ntfy.sh/' + encodeURIComponent(NTFY_TOPIC), {
      method: 'POST',
      headers: Object.assign({
        Title: 'New order ' + order.reference,
        Priority: 'high',
        Tags: 'shopping_cart'
      }, PUBLIC_URL ? { Click: PUBLIC_URL + '/admin/' } : {}),
      body: lines.join('\n')
    });
    if (!res.ok) console.error('[ntfy] HTTP ' + res.status);
  } catch (err) {
    console.error('[ntfy] ' + err.message);
  }
}

const wrap = (fn) => (req, res) => {
  fn(req, res).catch((err) => {
    console.error('[api]', err.message);
    res.status(err.status || 500).json({ error: err.message });
  });
};

/* --------------------------------------------------------------- storefront */
app.get('/api/health', wrap(async (req, res) => {
  res.json({ ok: true, storage: USE_MEMORY ? 'memory' : 'postgres' });
}));

app.get('/api/catalog', wrap(async (req, res) => {
  const cats = await query('SELECT * FROM categories ORDER BY position');
  res.json({
    categories: cats.rows.map(rowToCategory),
    products: await productsAll()
  });
}));

app.get('/api/products', wrap(async (req, res) => {
  const { category, q, min, max, sort } = req.query;
  let list = await productsAll();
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
}));

app.get('/api/products/:id', wrap(async (req, res) => {
  const product = await productOne(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json({ product });
}));

app.post('/api/cart/quote', wrap(async (req, res) => {
  res.json(await priceLines(req.body && req.body.items));
}));

app.post('/api/orders', wrap(async (req, res) => {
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

  const priced = await priceLines(body.items);
  for (const line of priced.lines) {
    if (line.qty > line.stock) {
      return res.status(409).json({ error: `Not enough stock for ${line.name.en} (${line.stock} left)` });
    }
  }

  const reference = 'SP-' + Date.now().toString(36).toUpperCase().slice(-6) + crypto.randomInt(100, 999);
  const now = new Date().toISOString();
  const pool = getPool();
  const client = await pool.connect();
  let orderId = null;
  try {
    await client.query('BEGIN');
    const ins = await client.query(
      `INSERT INTO orders
        (reference, name, phone, email, city, address, notes, payment, subtotal, shipping, total, status, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,'new',$12) RETURNING id`,
      [reference, String(customer.name).trim(), String(customer.phone), customer.email || '',
        customer.city, customer.address, customer.notes || '', body.payment === 'card' ? 'card' : 'cod',
        priced.subtotal, priced.shipping, priced.total, now]
    );
    orderId = ins.rows[0].id;
    for (const line of priced.lines) {
      await client.query(
        `INSERT INTO order_items
          (order_id, product_id, name_ar, name_en, color, variant, qty, unit_price, line_total)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [orderId, line.productId, line.name.ar, line.name.en, line.color, line.variant,
          line.qty, line.unit, line.line]
      );
      await client.query('UPDATE products SET stock = GREATEST(0, stock - $1) WHERE id = $2',
        [line.qty, line.productId]);
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  notifyNewOrder({
    reference,
    total: priced.total,
    itemCount: priced.lines.reduce((n, l) => n + l.qty, 0),
    payment: body.payment === 'card' ? 'card' : 'cod'
  });

  res.status(201).json({
    reference,
    orderId,
    subtotal: priced.subtotal,
    shipping: priced.shipping,
    total: priced.total,
    status: 'new'
  });
}));

app.get('/api/orders/:reference', wrap(async (req, res) => {
  const { rows } = await query('SELECT * FROM orders WHERE UPPER(reference) = UPPER($1)', [req.params.reference]);
  if (!rows.length) return res.status(404).json({ error: 'Order not found' });
  const order = rows[0];
  const items = await query('SELECT * FROM order_items WHERE order_id = $1 ORDER BY id', [order.id]);
  order.items = items.rows;
  res.json({ order });
}));

/* ------------------------------------------------------------------- admin */
/* A six-digit password on a public URL is guessable, so failures are counted per IP:
   MAX_FAILS inside WINDOW_MS locks that IP for LOCK_MS. In-memory is enough for one instance. */
const MAX_FAILS = 3;
const WINDOW_MS = 15 * 60 * 1000;
const LOCK_MS = 15 * 60 * 1000;
const attempts = new Map();

function clientIp(req) {
  return (req.ip || req.socket.remoteAddress || 'unknown').replace(/^::ffff:/, '');
}

function lockState(ip) {
  const rec = attempts.get(ip);
  if (!rec) return { locked: false, fails: 0 };
  if (rec.blockedUntil && rec.blockedUntil > Date.now()) {
    return { locked: true, until: rec.blockedUntil, fails: rec.fails };
  }
  if (rec.blockedUntil && rec.blockedUntil <= Date.now()) {
    attempts.delete(ip);
    return { locked: false, fails: 0 };
  }
  if (Date.now() - rec.firstAt > WINDOW_MS) {
    attempts.delete(ip);
    return { locked: false, fails: 0 };
  }
  return { locked: false, fails: rec.fails };
}

function recordFailure(ip) {
  const rec = attempts.get(ip);
  const now = Date.now();
  if (!rec || now - rec.firstAt > WINDOW_MS) {
    attempts.set(ip, { fails: 1, firstAt: now, blockedUntil: 0 });
    return 1;
  }
  rec.fails += 1;
  if (rec.fails >= MAX_FAILS) rec.blockedUntil = now + LOCK_MS;
  return rec.fails;
}

app.post('/api/admin/login', (req, res) => {
  const ip = clientIp(req);
  const state = lockState(ip);
  if (state.locked) {
    const mins = Math.max(1, Math.ceil((state.until - Date.now()) / 60000));
    return res.status(429).json({ error: `Too many attempts. Try again in ${mins} minute(s).` });
  }
  if (!ADMIN_PASS) return res.status(503).json({ error: 'Admin password is not configured on the server' });
  const password = String((req.body || {}).password || '');
  if (password !== ADMIN_PASS) {
    const fails = recordFailure(ip);
    const left = Math.max(0, MAX_FAILS - fails);
    return res.status(401).json({
      error: left > 0 ? `Wrong password. ${left} attempt(s) left before a 15 minute lock.` : 'Too many attempts. Locked for 15 minutes.'
    });
  }
  attempts.delete(ip);
  const payload = String(Date.now() + 1000 * 60 * 60 * 8);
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

app.get('/api/admin/stats', requireAdmin, wrap(async (req, res) => {
  const totals = await query(`SELECT COUNT(*) AS n, COALESCE(SUM(total), 0) AS revenue,
      COALESCE(SUM(CASE WHEN status = 'new' THEN 1 ELSE 0 END), 0) AS new_orders FROM orders`);
  const stock = await query(`SELECT COUNT(*) AS n, COALESCE(SUM(stock), 0) AS units,
      COALESCE(SUM(CASE WHEN stock <= 5 THEN 1 ELSE 0 END), 0) AS low FROM products`);
  const t = totals.rows[0];
  const s = stock.rows[0];
  res.json({
    orders: Number(t.n),
    revenue: Number(t.revenue),
    newOrders: Number(t.new_orders),
    products: Number(s.n),
    units: Number(s.units),
    lowStock: Number(s.low)
  });
}));

app.get('/api/admin/orders', requireAdmin, wrap(async (req, res) => {
  const orders = await query('SELECT * FROM orders ORDER BY id DESC');
  const items = await query('SELECT * FROM order_items ORDER BY id');
  orders.rows.forEach((order) => {
    order.items = items.rows.filter((i) => i.order_id === order.id);
  });
  res.json({ count: orders.rows.length, orders: orders.rows });
}));

app.patch('/api/admin/orders/:id', requireAdmin, wrap(async (req, res) => {
  const body = req.body || {};
  const id = Number(req.params.id);
  const sets = [];
  const params = [];
  if (body.status !== undefined) {
    const allowed = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    const status = String(body.status);
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Unknown status' });
    params.push(status);
    sets.push('status = $' + params.length);
  }
  if (body.wa_sent !== undefined) {
    params.push(!!body.wa_sent);
    sets.push('wa_sent = $' + params.length);
  }
  if (!sets.length) return res.status(400).json({ error: 'Nothing to update' });
  params.push(id);
  const out = await query('UPDATE orders SET ' + sets.join(', ') + ' WHERE id = $' + params.length + ' RETURNING id, status, wa_sent', params);
  if (!out.rows.length) return res.status(404).json({ error: 'Order not found' });
  res.json({ ok: true, id, status: out.rows[0].status, wa_sent: out.rows[0].wa_sent });
}));

app.get('/api/admin/products', requireAdmin, wrap(async (req, res) => {
  res.json({ products: await productsAll() });
}));

app.patch('/api/admin/products/:id', requireAdmin, wrap(async (req, res) => {
  const body = req.body || {};
  const product = await productOne(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  const stock = body.stock === undefined ? product.stock : Math.max(0, parseInt(body.stock, 10) || 0);
  const price = body.price === undefined ? product.price : Math.max(0, parseInt(body.price, 10) || 0);
  await query('UPDATE products SET stock = $1, price = $2 WHERE id = $3', [stock, price, req.params.id]);
  res.json({ ok: true, product: await productOne(req.params.id) });
}));

/* ------------------------------------------------------------------- static */
/* Static roots differ between hosts (plain Node, container, serverless bundle),
   so resolve them from a list of candidates or an explicit env override. */
function resolveDir(envKey, name) {
  if (process.env[envKey] && fs.existsSync(process.env[envKey])) return process.env[envKey];
  const candidates = [
    path.join(__dirname, '..', name),
    path.join(process.cwd(), name),
    path.join(process.cwd(), '..', name),
    path.join(__dirname, '..', '..', name)
  ];
  for (const dir of candidates) {
    if (fs.existsSync(dir)) return dir;
  }
  return candidates[0];
}

const PUBLIC_DIR = resolveDir('PUBLIC_DIR', 'public');
const ADMIN_DIR = resolveDir('ADMIN_DIR', 'admin');

app.use('/admin', express.static(ADMIN_DIR, { extensions: ['html'] }));
app.use(express.static(PUBLIC_DIR, { extensions: ['html'], maxAge: '1h' }));

app.use((req, res) => {
  res.status(404).sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

async function start() {
  await init();
  app.listen(PORT, () => {
    console.log(`Shop Pro running on http://localhost:${PORT}`);
    console.log(`Admin dashboard: http://localhost:${PORT}/admin`);
    if (!ADMIN_PASS) console.warn('[admin] ADMIN_PASS is not set — admin sign-in is disabled');
    console.log(`Storage: ${USE_MEMORY ? 'in-memory Postgres (dev)' : 'Postgres'}`);
    console.log(`Order alerts: ${NTFY_TOPIC ? 'ntfy topic ' + NTFY_TOPIC : 'off (set NTFY_TOPIC)'}`);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start:', err);
    process.exit(1);
  });
}

module.exports = { app, start };
