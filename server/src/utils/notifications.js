const pool = require('../db');

async function createNotification(userId, type, message, meta = {}) {
  const metaJson = JSON.stringify(meta || {});
  await pool.execute(
    'INSERT INTO notifications (user_id, type, message, meta_json, created_at) VALUES (?, ?, ?, ?, NOW())',
    [userId, type, message, metaJson]
  );
}

module.exports = { createNotification };
