const express = require('express');
const multer = require('multer');
const path = require('path');
const pool = require('../db');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/role');
const { createNotification } = require('../utils/notifications');

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, '../../uploads'),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const STATUS = ['Submitted', 'Assigned', 'In Progress', 'Resolved', 'Closed'];

router.get('/', auth, async (req, res) => {
  try {
    let query = `
      SELECT r.*, c.name AS category_name, u.name AS requester_name, s.name AS staff_name
      FROM requests r
      LEFT JOIN categories c ON r.category_id = c.id
      LEFT JOIN users u ON r.created_by = u.id
      LEFT JOIN users s ON r.assigned_to = s.id
    `;
    const params = [];

    if (req.user.role === 'user') {
      query += ' WHERE r.created_by = ?';
      params.push(req.user.id);
    } else if (req.user.role === 'staff') {
      query += ' WHERE r.assigned_to = ?';
      params.push(req.user.id);
    }

    query += ' ORDER BY r.created_at DESC';

    const [rows] = await pool.execute(query, params);
    return res.json(rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load requests.' });
  }
});

router.get('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      `SELECT r.*, c.name AS category_name, u.name AS requester_name, s.name AS staff_name
       FROM requests r
       LEFT JOIN categories c ON r.category_id = c.id
       LEFT JOIN users u ON r.created_by = u.id
       LEFT JOIN users s ON r.assigned_to = s.id
       WHERE r.id = ? LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Request not found.' });
    }

    const request = rows[0];
    if (req.user.role === 'user' && request.created_by !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    if (req.user.role === 'staff' && request.assigned_to !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const [attachments] = await pool.execute(
      'SELECT id, file_path, original_name, mime_type FROM attachments WHERE request_id = ? ORDER BY created_at DESC',
      [id]
    );

    return res.json({ ...request, attachments });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to load request.' });
  }
});

router.post('/', auth, upload.array('photos', 5), async (req, res) => {
  try {
    if (req.user.role !== 'user') {
      return res.status(403).json({ message: 'Only general users can submit requests.' });
    }

    const { type, title, description, category_id, priority, location } = req.body || {};

    if (!type || !title || !description || !category_id) {
      return res.status(400).json({ message: 'Missing required fields.' });
    }

    const [result] = await pool.execute(
      `INSERT INTO requests (type, title, description, category_id, priority, location, status, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'Submitted', ?, NOW(), NOW())`,
      [type, title, description, category_id, priority || 'Medium', location || null, req.user.id]
    );

    const requestId = result.insertId;

    if (req.files && req.files.length > 0) {
      const attachmentValues = req.files.map((file) => [
        requestId,
        file.filename,
        file.originalname,
        file.mimetype,
      ]);
      await pool.query(
        'INSERT INTO attachments (request_id, file_path, original_name, mime_type, created_at) VALUES ? ',
        [attachmentValues.map((row) => [...row, new Date()])]
      );
    }

    await createNotification(
      req.user.id,
      'request_submitted',
      `Your request "${title}" has been submitted.`,
      { requestId }
    );

    return res.status(201).json({ id: requestId });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create request.' });
  }
});

router.put('/:id/assign', auth, requireRole('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { staffId } = req.body || {};
    if (!staffId) {
      return res.status(400).json({ message: 'Staff ID is required.' });
    }

    const [requests] = await pool.execute('SELECT * FROM requests WHERE id = ? LIMIT 1', [id]);
    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request not found.' });
    }

    await pool.execute(
      "UPDATE requests SET assigned_to = ?, status = 'Assigned', updated_at = NOW() WHERE id = ?",
      [staffId, id]
    );

    const request = requests[0];
    await createNotification(
      request.created_by,
      'request_assigned',
      `Your request "${request.title}" has been assigned to a service staff.`,
      { requestId: request.id }
    );
    await createNotification(
      staffId,
      'request_assigned',
      `You have been assigned request "${request.title}".`,
      { requestId: request.id }
    );

    return res.json({ message: 'Request assigned.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to assign request.' });
  }
});

router.put('/:id/status', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, resolution_notes } = req.body || {};

    if (!STATUS.includes(status)) {
      return res.status(400).json({ message: 'Invalid status.' });
    }

    const [requests] = await pool.execute('SELECT * FROM requests WHERE id = ? LIMIT 1', [id]);
    if (requests.length === 0) {
      return res.status(404).json({ message: 'Request not found.' });
    }

    const request = requests[0];

    if (req.user.role === 'staff' && request.assigned_to !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    if (req.user.role === 'user') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const resolvedAt = status === 'Resolved' ? new Date() : null;
    const closedAt = status === 'Closed' ? new Date() : null;

    await pool.execute(
      `UPDATE requests SET status = ?, resolution_notes = ?, resolved_at = COALESCE(?, resolved_at), closed_at = COALESCE(?, closed_at), updated_at = NOW() WHERE id = ?`,
      [status, resolution_notes || request.resolution_notes, resolvedAt, closedAt, id]
    );

    await createNotification(
      request.created_by,
      'status_update',
      `Your request "${request.title}" status is now ${status}.`,
      { requestId: request.id }
    );

    return res.json({ message: 'Status updated.' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to update status.' });
  }
});

module.exports = router;
