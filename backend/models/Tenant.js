const mongoose = require('mongoose');

const TenantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true }, // e.g., 'acme', 'globex'
  plan: { type: String, enum: ['free','pro'], default: 'free' } // free => limit 3 notes
}, { timestamps: true });

module.exports = mongoose.model('Tenant', TenantSchema);
