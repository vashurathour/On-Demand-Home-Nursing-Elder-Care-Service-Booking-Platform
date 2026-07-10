const express = require('express');
const { pool } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// POST /api/bookings - patient books a nurse
router.post('/', requireAuth, requireRole('patient'), async (req, res) => {
  const { nurse_id, service_type, scheduled_at, duration_hours, address, notes } = req.body;

  if (!nurse_id || !service_type || !scheduled_at || !address) {
    return res.status(400).json({ error: 'nurse_id, service_type, scheduled_at and address are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO bookings (patient_id, nurse_id, service_type, scheduled_at, duration_hours, address, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [req.user.id, nurse_id, service_type, scheduled_at, duration_hours || 2, address, notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not create booking' });
  }
});

// GET /api/bookings/mine - bookings for the logged-in user (patient or nurse)
router.get('/mine', requireAuth, async (req, res) => {
  try {
    const column = req.user.role === 'nurse' ? 'nurse_id' : 'patient_id';
    const result = await pool.query(
      `SELECT b.*, p.name AS patient_name, n.name AS nurse_name
       FROM bookings b
       JOIN users p ON p.id = b.patient_id
       JOIN users n ON n.id = b.nurse_id
       WHERE b.${column} = $1
       ORDER BY b.scheduled_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not fetch bookings' });
  }
});

// PATCH /api/bookings/:id/status - nurse accepts/rejects/completes, patient cancels
router.patch('/:id/status', requireAuth, async (req, res) => {
  const { status } = req.body;
  const allowed = ['accepted', 'rejected', 'completed', 'cancelled'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: `status must be one of ${allowed.join(', ')}` });
  }

  try {
    const existing = await pool.query('SELECT * FROM bookings WHERE id = $1', [req.params.id]);
    const booking = existing.rows[0];
    if (!booking) return res.status(404).json({ error: 'Booking not found' });

    const isOwnerPatient = req.user.role === 'patient' && booking.patient_id === req.user.id;
    const isOwnerNurse = req.user.role === 'nurse' && booking.nurse_id === req.user.id;
    if (!isOwnerPatient && !isOwnerNurse) {
      return res.status(403).json({ error: 'Not your booking' });
    }
    if (isOwnerPatient && status !== 'cancelled') {
      return res.status(403).json({ error: 'Patients can only cancel bookings' });
    }

    const result = await pool.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not update booking' });
  }
});

module.exports = router;
