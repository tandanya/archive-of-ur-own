const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET;
const EXPIRY_HOURS = parseInt(process.env.JWT_EXPIRY_HOURS || '24');

function signToken(payload) {
  return jwt.sign(payload, SECRET, {
    expiresIn: EXPIRY_HOURS + 'h',
    algorithm: 'HS256',
  });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
}

module.exports = { signToken, verifyToken };
