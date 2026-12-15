/* Vercel serverless entry: one function serves the whole Express app.
   The database is initialised lazily on the first request of each cold start. */
'use strict';

const { app } = require('../server/server');
const db = require('../server/db');

let ready = null;
function ensureDb() {
  if (!ready) {
    ready = db.init().catch((err) => {
      ready = null;
      throw err;
    });
  }
  return ready;
}

module.exports = async function handler(req, res) {
  try {
    await ensureDb();
  } catch (err) {
    res.statusCode = 500;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error: 'Database unavailable: ' + err.message }));
    return;
  }
  return app(req, res);
};
