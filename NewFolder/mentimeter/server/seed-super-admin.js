require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('./models/Admin');

const SUPER = {
  name: 'Super Admin',
  email: process.env.SUPER_EMAIL || 'super@masai.com',
  password: process.env.SUPER_PASSWORD || 'super123',
  role: 'superadmin',
};

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);

  const existing = await Admin.findOne({ role: 'superadmin' });
  if (existing) {
    console.log(`Super admin already exists → email: ${existing.email}`);
    process.exit(0);
  }

  await Admin.create(SUPER);
  console.log(`✓ Super admin created`);
  console.log(`  Email   : ${SUPER.email}`);
  console.log(`  Password: ${SUPER.password}`);
  console.log(`  Login at: http://localhost:5173/super/login`);
  process.exit(0);
}

run().catch((err) => { console.error(err); process.exit(1); });
