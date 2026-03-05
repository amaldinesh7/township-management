const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');

const router = express.Router();

router.get('/staff-pending', auth, requireRole('admin'), async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      "SELECT id, name, email, phone, created_at FROM users WHERE role = 'staff' AND is_approved = 0 ORDER BY created_at DESC"
    );
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load staff approvals.' });
  }
});

router.put('/staff/:id/approve', auth, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute('UPDATE users SET is_approved = 1, updated_at = NOW() WHERE id = ? AND role = "staff"', [id]);
    return res.json({ message: 'Staff approved.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to approve staff.' });
  }
});

router.get('/staff', auth, requireRole('admin'), async (_req, res) => {
  try {
    const [rows] = await pool.execute(
      \"SELECT id, name, email FROM users WHERE role = 'staff' AND is_approved = 1 ORDER BY name\"
    );
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load staff list.' });
  }
});

module.exports = router;
