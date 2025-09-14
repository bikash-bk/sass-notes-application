const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Tenant = require('../models/Tenant');
const JWT_SECRET = process.env.JWT_SECRET;

module.exports = async function auth(req, res, next) {
  const authHeader = req.header('Authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if(!token) return res.status(401).json({ error: 'No token' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(payload.userId);
    if(!user) return res.status(401).json({ error: 'Invalid token - user not found' });
    const tenant = await Tenant.findById(user.tenantId);
    if(!tenant) return res.status(401).json({ error: 'Tenant not found' });
    req.user = user;
    req.tenant = tenant;
    next();
  } catch(err) {
    console.error(err);
    return res.status(401).json({ error: 'Invalid token' });
  }
}
