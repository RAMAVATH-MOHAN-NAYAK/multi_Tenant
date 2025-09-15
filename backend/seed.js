const mongoose = require('mongoose');
const Tenant = require('./models/Tenant');

async function seed() {
  await mongoose.connect(process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/multitenant_notes');

  const tenants = [
    { name: 'Acme Corp', slug: 'acme' },
    { name: 'Globex Inc', slug: 'globex' }
  ];

  await Tenant.deleteMany({});
  await Tenant.insertMany(tenants);

  console.log('✅ Tenants seeded');
  mongoose.disconnect();
}

seed().catch(err => {
  console.error('❌ Seed error', err);
  process.exit(1);
});
