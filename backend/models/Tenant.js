// models/Tenant.js
// const mongoose = require('mongoose');
// const Schema = mongoose.Schema;

// const TenantSchema = new Schema({
//   name: { type: String, required: true, unique: true }
// });

// module.exports = mongoose.model('Tenant', TenantSchema);


const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  plan: { type: String, enum: ['free', 'pro'], default: 'free' },
});

module.exports = mongoose.model('Tenant', tenantSchema);
