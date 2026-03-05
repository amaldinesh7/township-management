const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/me', auth, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, phone, address, unit, role, is_approved FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    if (rows.length === 0) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to fetch profile.' });
  }
});

router.put('/me', auth, async (req, res) => {
  try {
    const { name, phone, address, unit } = req.body || {};
    await pool.execute(
      'UPDATE users SET name = ?, phone = ?, address = ?, unit = ?, updated_at = NOW() WHERE id = ?',
      [name || null, phone || null, address || null, unit || null, req.user.id]
    );
    const [rows] = await pool.execute(
      'SELECT id, name, email, phone, address, unit, role, is_approved FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    return res.json(rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update profile.' });
  }
});

module.exports = router;
