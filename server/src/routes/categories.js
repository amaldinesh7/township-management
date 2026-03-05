const express = require('express');
const pool = require('../db');

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const [rows] = await pool.execute('SELECT id, name, type FROM categories WHERE active = 1 ORDER BY name');
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load categories.' });
  }
});

module.exports = router;
