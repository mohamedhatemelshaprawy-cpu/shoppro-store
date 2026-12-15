/* Shop Pro — SQLite schema and seed.
   The catalogue lives in public/data/products.json; on first boot it is loaded
   into SQLite. After that the database is the source of truth (admin edits
   prices and stock there), and the JSON file stays the seed for a fresh clone. */
'use strict';

const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'shoppro.db');
const SEED_PATH = path.join(__dirname, '..', 'public', 'data', 'products.json');

function open() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  migrate(db);
  seed(db);
  return db;
}

function migrate(db) {
  db.exec(`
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
      category    TEXT NOT NULL REFERENCES categories(id),
      brand       TEXT NOT NULL,
      name_ar     TEXT NOT NULL,
      name_en     TEXT NOT NULL,
      tagline_ar  TEXT,
      tagline_en  TEXT,
      desc_ar     TEXT,
      desc_en     TEXT,
      price       INTEGER NOT NULL,
      compare_at  INTEGER,
      rating      REAL DEFAULT 0,
      reviews     INTEGER DEFAULT 0,
      stock       INTEGER DEFAULT 0,
      badge_type  TEXT,
      badge_ar    TEXT,
      badge_en    TEXT,
      colors      TEXT DEFAULT '[]',
      variants    TEXT DEFAULT '[]',
      specs       TEXT DEFAULT '[]',
      images      TEXT DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS orders (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      reference  TEXT NOT NULL UNIQUE,
      name       TEXT NOT NULL,
      phone      TEXT NOT NULL,
      email      TEXT,
      city       TEXT,
      address    TEXT,
      notes      TEXT,
      payment    TEXT NOT NULL DEFAULT 'cod',
      subtotal   INTEGER NOT NULL,
      shipping   INTEGER NOT NULL,
      total      INTEGER NOT NULL,
      status     TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id   INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id TEXT NOT NULL,
      name_ar    TEXT,
      name_en    TEXT,
      color      TEXT,
      variant    TEXT,
      qty        INTEGER NOT NULL,
      unit_price INTEGER NOT NULL,
      line_total INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
    CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);
  `);
}

function seed(db) {
  const count = db.prepare('SELECT COUNT(*) AS n FROM products').get().n;
  if (count > 0) return;

  const seedData = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
  const insertCat = db.prepare(`INSERT INTO categories (id, name_ar, name_en, icon, blurb_ar, blurb_en, position)
    VALUES (@id, @name_ar, @name_en, @icon, @blurb_ar, @blurb_en, @position)`);
  const insertProduct = db.prepare(`INSERT INTO products
    (id, category, brand, name_ar, name_en, tagline_ar, tagline_en, desc_ar, desc_en, price, compare_at,
     rating, reviews, stock, badge_type, badge_ar, badge_en, colors, variants, specs, images)
    VALUES (@id, @category, @brand, @name_ar, @name_en, @tagline_ar, @tagline_en, @desc_ar, @desc_en, @price, @compare_at,
     @rating, @reviews, @stock, @badge_type, @badge_ar, @badge_en, @colors, @variants, @specs, @images)`);

  const run = db.transaction(() => {
    seedData.categories.forEach((cat, i) => {
      insertCat.run({
        id: cat.id,
        name_ar: cat.name.ar,
        name_en: cat.name.en,
        icon: cat.icon,
        blurb_ar: cat.blurb ? cat.blurb.ar : '',
        blurb_en: cat.blurb ? cat.blurb.en : '',
        position: i
      });
    });
    seedData.products.forEach((p) => {
      insertProduct.run({
        id: p.id,
        category: p.category,
        brand: p.brand,
        name_ar: p.name.ar,
        name_en: p.name.en,
        tagline_ar: p.tagline.ar,
        tagline_en: p.tagline.en,
        desc_ar: p.description.ar,
        desc_en: p.description.en,
        price: p.price,
        compare_at: p.compareAt || null,
        rating: p.rating,
        reviews: p.reviews,
        stock: p.stock,
        badge_type: p.badge ? p.badge.type : null,
        badge_ar: p.badge ? p.badge.ar : null,
        badge_en: p.badge ? p.badge.en : null,
        colors: JSON.stringify(p.colors || []),
        variants: JSON.stringify(p.variants || []),
        specs: JSON.stringify(p.specs || []),
        images: JSON.stringify(p.images || [])
      });
    });
  });
  run();
  console.log(`[db] seeded ${seedData.products.length} products and ${seedData.categories.length} categories`);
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
    images: JSON.parse(row.images || '[]')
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

module.exports = { open, rowToProduct, rowToCategory, DB_PATH };
