const express = require('express');
const router = express.Router();
const Tenant = require('../models/Tenant');
const User = require('../models/User');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const bcrypt = require('bcryptjs');

// POST /tenants/:slug/upgrade
router.post('/:slug/upgrade', auth, async (req, res) => {
  const { slug } = req.params;
  // Ensure the requester is admin and belongs to the tenant
  if(!req.tenant || req.tenant.slug !== slug) return res.status(403).json({ error: 'Tenant mismatch' });
  if(req.user.role !== 'Admin') return res.status(403).json({ error: 'Only Admin can upgrade' });

  const tenant = await Tenant.findOne({ slug });
  if(!tenant) return res.status(404).json({ error: 'Tenant not found' });
  tenant.plan = 'pro';
  await tenant.save();
  return res.json({ message: 'Upgraded to Pro', tenant: { slug: tenant.slug, plan: tenant.plan } });
});

// POST /tenants/:slug/invite - Admin creates a user for tenant (simple invite)
router.post('/:slug/invite', auth, async (req, res) => {
  const { slug } = req.params;
  if(req.tenant.slug !== slug) return res.status(403).json({ error: 'Tenant mismatch' });
  if(req.user.role !== 'Admin') return res.status(403).json({ error: 'Only Admin can invite' });

  const { email, role } = req.body;
  if(!email || !role) return res.status(400).json({ error: 'email and role required' });
  const tenant = await Tenant.findOne({ slug });
  const existing = await User.findOne({ email: email.toLowerCase() });
  if(existing) return res.status(400).json({ error: 'User already exists' });

  const password = 'password'; // for test simplicity; in prod send invite email & set password
  const passwordHash = await bcrypt.hash(password, 10);
  const user = new User({ email: email.toLowerCase(), passwordHash, role, tenantId: tenant._id });
  await user.save();
  return res.json({ message: 'User invited', user: { email: user.email, role: user.role } });
});

module.exports = router;
