require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const connectDB = require('../config/db');

const seed = async () => {
  await connectDB();
  try {
    await Admin.deleteMany({ email: process.env.ADMIN_EMAIL });
    const admin = await Admin.create({
      name: 'Super Admin',
      email: process.env.ADMIN_EMAIL || 'admin@org.com',
      password: process.env.ADMIN_PASSWORD || 'Admin@123',
    });
    console.log(`Admin seeded: ${admin.email}`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seed();
