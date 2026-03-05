const express = require('express');
const pool = require('../db');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, type, message, meta_json, read_at, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load notifications.' });
  }
});

router.put('/:id/read', auth, async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute(
      'UPDATE notifications SET read_at = NOW() WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    );
    return res.json({ message: 'Notification marked as read.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update notification.' });
  }
});

router.put('/read-all', auth, async (req, res) => {
  try {
    await pool.execute('UPDATE notifications SET read_at = NOW() WHERE user_id = ? AND read_at IS NULL', [
      req.user.id,
    ]);
    return res.json({ message: 'All notifications marked as read.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update notifications.' });
  }
});

module.exports = router;
