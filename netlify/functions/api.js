/* Netlify function: the whole Express app behind serverless-http. */
'use strict';

const serverless = require('serverless-http');
const { app } = require('../../server/server');
const db = require('../../server/db');

let ready = null;
function ensureDb() {
  if (!ready) ready = db.init().catch((err) => { ready = null; throw err; });
  return ready;
}

const proxy = serverless(app, { binary: ['image/*', 'font/*', 'application/pdf', 'application/octet-stream'] });

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;
  await ensureDb();
  return proxy(event, context);
};
