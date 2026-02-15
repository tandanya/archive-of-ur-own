const { cookies } = require('next/headers');
const { verifyToken } = require('./jwt');
const { getDb } = require('../db/index');

function getAuthUser() {
  const cookieStore = cookies();
  const token = cookieStore.get('auth_token');
  if (!token) return null;

  const payload = verifyToken(token.value);
  if (!payload) return null;

  const database = getDb();
  const user = database
    .prepare('SELECT id, username, display_name, email, bio, created_at FROM users WHERE id = ?')
    .get(payload.userId);

  return user || null;
}

function requireAuth() {
  const user = getAuthUser();
  if (!user) throw new Error('UNAUTHORIZED');
  return user;
}

function logAudit(userId, action, resourceType, resourceId, details) {
  try {
    const database = getDb();
    database.prepare(
      'INSERT INTO audit_log (user_id, action, resource_type, resource_id, details) VALUES (?, ?, ?, ?, ?)'
    ).run(userId, action, resourceType || null, resourceId || null, details || '');
  } catch (err) {
    console.error('Audit log error:', err);
  }
}

module.exports = { getAuthUser, requireAuth, logAudit };
