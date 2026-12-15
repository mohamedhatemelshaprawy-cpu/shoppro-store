/* Shop Pro — Postgres data layer.
   The catalogue lives in public/data/products.json and is loaded on first boot.
   After that the database is the source of truth (the admin edits prices and
   stock there). Set DATABASE_URL to a Postgres connection string; in local dev
   without DATABASE_URL the app uses an in-memory Postgres (pg-mem). */
'use strict';

const fs = require('fs');
const path = require('path');

const SEED_CANDIDATES = [
  process.env.SEED_PATH,
  path.join(__dirname, '..', 'public', 'data', 'products.json'),
  path.join(__dirname, 'public', 'data', 'products.json'),
  path.join(__dirname, '..', '..', 'public', 'data', 'products.json'),
  path.join(process.cwd(), 'public', 'data', 'products.json')
].filter(Boolean);

function seedPath() {
  for (const candidate of SEED_CANDIDATES) {
    try {
      if (fs.existsSync(candidate)) return candidate;
    } catch (err) { /* keep looking */ }
  }
  return SEED_CANDIDATES[1];
}
const CONNECTION = process.env.DATABASE_URL || '';
const USE_MEMORY = !CONNECTION;

let pool = null;

function makePool() {
  if (USE_MEMORY) {
    // local dev / tests: real Postgres SQL over an in-memory engine
    const { newDb } = require('pg-mem');
    const mem = newDb();
    const adapter = mem.adapters.createPg();
    return new adapter.Pool();
  }
  const { Pool } = require('pg');
  const needsSsl = !/localhost|127\.0\.0\.1/.test(CONNECTION);
  return new Pool({
    connectionString: CONNECTION,
    ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
    max: 5,
    idleTimeoutMillis: 30000
  });
}

async function query(text, params) {
  return pool.query(text, params);
}

async function migrate() {
  await query(`
    CREATE TABLE IF NOT EXISTS categories (
      id        TEXT PRIMARY KEY,
      name_ar   TEXT NOT NULL,
      name_en   TEXT NOT NULL,
      icon      TEXT,
      blurb_ar  TEXT,
      blurb_en  TEXT,
      position  INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS products (
      id          TEXT PRIMARY KEY,
      category    TEXT NOT NULL,
      brand       TEXT NOT NULL,
      name_ar     TEXT NOT NULL,
      name_en     TEXT NOT NULL,
      tagline_ar  TEXT,
      tagline_en  TEXT,
      desc_ar     TEXT,
      desc_en     TEXT,
      price       INTEGER NOT NULL,
      compare_at  INTEGER,
      rating      DOUBLE PRECISION DEFAULT 0,
      reviews     INTEGER DEFAULT 0,
      stock       INTEGER DEFAULT 0,
      badge_type  TEXT,
      badge_ar    TEXT,
      badge_en    TEXT,
      colors      TEXT DEFAULT '[]',
      variants    TEXT DEFAULT '[]',
      specs       TEXT DEFAULT '[]',
      images      TEXT DEFAULT '[]',
      image_data  TEXT,
      image_mime  TEXT
    );

    ALTER TABLE products ADD COLUMN IF NOT EXISTS image_data TEXT;
    ALTER TABLE products ADD COLUMN IF NOT EXISTS image_mime TEXT;

    CREATE TABLE IF NOT EXISTS orders (
      id          SERIAL PRIMARY KEY,
      reference   TEXT NOT NULL UNIQUE,
      name        TEXT NOT NULL,
      phone       TEXT NOT NULL,
      email       TEXT,
      city        TEXT,
      address     TEXT,
      notes       TEXT,
      payment     TEXT NOT NULL DEFAULT 'cod',
      subtotal    INTEGER NOT NULL,
      shipping    INTEGER NOT NULL,
      total       INTEGER NOT NULL,
      status      TEXT NOT NULL DEFAULT 'new',
      wa_sent     BOOLEAN NOT NULL DEFAULT FALSE,
      created_at  TIMESTAMPTZ NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id          SERIAL PRIMARY KEY,
      order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id  TEXT NOT NULL,
      name_ar     TEXT,
      name_en     TEXT,
      color       TEXT,
      variant     TEXT,
      qty         INTEGER NOT NULL,
      unit_price  INTEGER NOT NULL,
      line_total  INTEGER NOT NULL
    );

    ALTER TABLE orders ADD COLUMN IF NOT EXISTS wa_sent BOOLEAN NOT NULL DEFAULT FALSE;

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
  `);
}

async function seed() {
  const count = Number((await query('SELECT COUNT(*) AS n FROM products')).rows[0].n);
  if (count > 0) return;

  const seedData = JSON.parse(fs.readFileSync(seedPath(), 'utf8'));
  for (let i = 0; i < seedData.categories.length; i += 1) {
    const cat = seedData.categories[i];
    await query(
      `INSERT INTO categories (id, name_ar, name_en, icon, blurb_ar, blurb_en, position)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO NOTHING`,
      [cat.id, cat.name.ar, cat.name.en, cat.icon || '',
        cat.blurb ? cat.blurb.ar : '', cat.blurb ? cat.blurb.en : '', i]
    );
  }
  for (const p of seedData.products) {
    await query(
      `INSERT INTO products
        (id, category, brand, name_ar, name_en, tagline_ar, tagline_en, desc_ar, desc_en, price,
         compare_at, rating, reviews, stock, badge_type, badge_ar, badge_en, colors, variants, specs, images)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
       ON CONFLICT (id) DO NOTHING`,
      [p.id, p.category, p.brand, p.name.ar, p.name.en, p.tagline.ar, p.tagline.en,
        p.description.ar, p.description.en, p.price, p.compareAt || null, p.rating, p.reviews,
        p.stock, p.badge ? p.badge.type : null, p.badge ? p.badge.ar : null, p.badge ? p.badge.en : null,
        JSON.stringify(p.colors || []), JSON.stringify(p.variants || []), JSON.stringify(p.specs || []),
        JSON.stringify(p.images || [])]
    );
  }
  console.log(`[db] seeded ${seedData.products.length} products and ${seedData.categories.length} categories`);
}

async function init() {
  if (pool) return pool;
  const candidate = makePool();
  pool = candidate;
  try {
    await migrate();
    await seed();
  } catch (err) {
    pool = null;
    try { if (candidate && candidate.end) await candidate.end(); } catch (closeErr) { /* ignore */ }
    throw err;
  }
  return pool;
}

function getPool() {
  if (!pool) throw new Error('db.init() has not run');
  return pool;
}

/* Row -> the JSON shape the front-end already uses. */
function rowToProduct(row) {
  return {
    id: row.id,
    category: row.category,
    brand: row.brand,
    name: { ar: row.name_ar, en: row.name_en },
    tagline: { ar: row.tagline_ar, en: row.tagline_en },
    description: { ar: row.desc_ar, en: row.desc_en },
    price: row.price,
    compareAt: row.compare_at,
    rating: row.rating,
    reviews: row.reviews,
    stock: row.stock,
    badge: row.badge_type ? { type: row.badge_type, ar: row.badge_ar, en: row.badge_en } : null,
    colors: JSON.parse(row.colors || '[]'),
    variants: JSON.parse(row.variants || '[]'),
    specs: JSON.parse(row.specs || '[]'),
    images: JSON.parse(row.images || '[]'),
    hasImage: !!row.image_data
  };
}

function rowToCategory(row) {
  return {
    id: row.id,
    name: { ar: row.name_ar, en: row.name_en },
    icon: row.icon,
    blurb: { ar: row.blurb_ar, en: row.blurb_en }
  };
}

module.exports = { init, query, getPool, rowToProduct, rowToCategory, USE_MEMORY };
