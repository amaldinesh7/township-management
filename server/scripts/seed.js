const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const pool = require('../src/db');

dotenv.config();

const categories = [
  { name: 'Water Supply', type: 'service' },
  { name: 'Electricity', type: 'service' },
  { name: 'Road Maintenance', type: 'service' },
  { name: 'Garbage Pickup', type: 'service' },
  { name: 'Street Lighting', type: 'service' },
  { name: 'Noise Complaint', type: 'complaint' },
  { name: 'Safety & Security', type: 'complaint' },
  { name: 'Public Nuisance', type: 'complaint' },
  { name: 'Drainage', type: 'complaint' },
];

const staffUsers = [
  { name: 'Jane Smith', email: 'jane.smith@township.local', password: 'Staff123!' },
  { name: 'John Doe', email: 'john.doe@township.local', password: 'Staff123!' },
  { name: 'Alice Wilson', email: 'alice.wilson@township.local', password: 'Staff123!' },
];

async function seed() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@township.local';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';

  const [existingAdmin] = await pool.execute('SELECT id FROM users WHERE email = ?', [adminEmail]);
  if (existingAdmin.length === 0) {
    const hash = await bcrypt.hash(adminPassword, 10);
    await pool.execute(
      `INSERT INTO users (name, email, password_hash, role, is_approved, created_at, updated_at)
       VALUES (?, ?, ?, 'admin', 1, NOW(), NOW())`,
      ['Township Admin', adminEmail, hash]
    );
  }

  for (const staff of staffUsers) {
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [staff.email]);
    if (existing.length === 0) {
      const hash = await bcrypt.hash(staff.password, 10);
      await pool.execute(
        `INSERT INTO users (name, email, password_hash, role, is_approved, created_at, updated_at)
         VALUES (?, ?, ?, 'staff', 1, NOW(), NOW())`,
        [staff.name, staff.email, hash]
      );
    }
  }

  for (const category of categories) {
    const [existingCategory] = await pool.execute(
      'SELECT id FROM categories WHERE name = ? AND type = ? LIMIT 1',
      [category.name, category.type]
    );
    if (existingCategory.length === 0) {
      await pool.execute('INSERT INTO categories (name, type, active) VALUES (?, ?, 1)', [
        category.name,
        category.type,
      ]);
    }
  }

  console.log('Seed complete.');
  process.exit(0);
}

seed().catch((error) => {
  console.error('Seed failed:', error);
  process.exit(1);
});
