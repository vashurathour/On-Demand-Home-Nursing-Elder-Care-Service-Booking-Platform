const express = require('express');
const { pool } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

// GET /api/nurses - list available nurses (public, patients browse this)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT u.id, u.name, np.specialization, np.experience_years,
             np.hourly_rate, np.bio, np.is_available
      FROM users u
      JOIN nurse_profiles np ON np.user_id = u.id
      WHERE u.role = 'nurse'
      ORDER BY np.is_available DESC, np.experience_years DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not fetch nurses' });
  }
});

// PUT /api/nurses/me - nurse updates own profile
router.put('/me', requireAuth, requireRole('nurse'), async (req, res) => {
  const { specialization, experience_years, hourly_rate, bio, is_available } = req.body;
  try {
    const result = await pool.query(
      `UPDATE nurse_profiles
       SET specialization = COALESCE($1, specialization),
           experience_years = COALESCE($2, experience_years),
           hourly_rate = COALESCE($3, hourly_rate),
           bio = COALESCE($4, bio),
           is_available = COALESCE($5, is_available)
       WHERE user_id = $6
       RETURNING *`,
      [specialization, experience_years, hourly_rate, bio, is_available, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not update profile' });
  }
});

module.exports = router;
