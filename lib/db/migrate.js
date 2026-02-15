const fs = require('fs');
const path = require('path');
const { getDb } = require('./index');

function runMigrations() {
  const database = getDb();
  const schemaPath = path.join(process.cwd(), 'lib', 'db', 'schema.sql');
  const schema = fs.readFileSync(schemaPath, 'utf-8');
  database.exec(schema);
  console.log('Database migrations complete');
}

module.exports = { runMigrations };
