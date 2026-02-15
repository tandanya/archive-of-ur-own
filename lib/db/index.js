const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DATA_DIR = process.env.DATA_DIR || './data';
const DB_PATH = path.join(DATA_DIR, 'archive.db');

let db = null;

function getDb() {
  if (db) return db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  return db;
}

function isSetupComplete() {
  const database = getDb();
  try {
    const row = database.prepare('SELECT COUNT(*) as count FROM users').get();
    return row.count > 0;
  } catch {
    return false;
  }
}

module.exports = { getDb, isSetupComplete };
ENDOFFILEcat > lib/db/index.js << 'ENDOFFILE'
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DATA_DIR = process.env.DATA_DIR || './data';
const DB_PATH = path.join(DATA_DIR, 'archive.db');

let db = null;

function getDb() {
  if (db) return db;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  return db;
}

function isSetupComplete() {
  const database = getDb();
  try {
    const row = database.prepare('SELECT COUNT(*) as count FROM users').get();
    return row.count > 0;
  } catch {
    return false;
  }
}

module.exports = { getDb, isSetupComplete };
