const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../db');

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET || 'dev_secret',
    { expiresIn: '7d' }
  );
}

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, address, unit, requestedRole } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const isStaffRequest = requestedRole === 'staff';
    const role = isStaffRequest ? 'staff' : 'user';
    const isApproved = isStaffRequest ? 0 : 1;
    const requestedRoleValue = isStaffRequest ? 'staff' : null;

    const [result] = await pool.execute(
      `INSERT INTO users (name, email, phone, address, unit, password_hash, role, is_approved, requested_role, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [name, email, phone || null, address || null, unit || null, passwordHash, role, isApproved, requestedRoleValue]
    );

    const user = {
      id: result.insertId,
      name,
      email,
      role,
      is_approved: Boolean(isApproved),
    };

    return res.status(201).json({ user });
  } catch (error) {
    return res.status(500).json({ message: 'Registration failed.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    if (user.role === 'staff' && !user.is_approved) {
      return res.status(403).json({ message: 'Awaiting admin approval.' });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        is_approved: Boolean(user.is_approved),
      },
    });
  } catch (error) {
    return res.status(500).json({ message: 'Login failed.' });
  }
});

router.post('/logout', async (_req, res) => res.json({ message: 'Logged out.' }));

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email) {
      return res.status(400).json({ message: 'Email is required.' });
    }

    const [rows] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (rows.length === 0) {
      return res.json({ message: 'If the email exists, a reset token has been generated.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const userId = rows[0].id;

    await pool.execute(
      'INSERT INTO password_resets (user_id, token_hash, expires_at) VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 1 HOUR))',
      [userId, tokenHash]
    );

    return res.json({
      message: 'Reset token generated (dev-only).',
      token,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Password reset failed.' });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body || {};
    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required.' });
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const [rows] = await pool.execute(
      'SELECT * FROM password_resets WHERE token_hash = ? AND used_at IS NULL AND expires_at > NOW() LIMIT 1',
      [tokenHash]
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: 'Invalid or expired token.' });
    }

    const resetRow = rows[0];
    const passwordHash = await bcrypt.hash(newPassword, 10);

    await pool.execute('UPDATE users SET password_hash = ?, updated_at = NOW() WHERE id = ?', [
      passwordHash,
      resetRow.user_id,
    ]);
    await pool.execute('UPDATE password_resets SET used_at = NOW() WHERE id = ?', [resetRow.id]);

    return res.json({ message: 'Password updated successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Password reset failed.' });
  }
});

module.exports = router;
