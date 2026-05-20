import express from 'express';
import pool from '../db/pool.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// GET /api/content — get all content for the authenticated user
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, type, prompt, body, title, created_at
       FROM content
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.user.id]
    );

    res.json({ content: result.rows });
  } catch (err) {
    console.error('Get content error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/content/:id — delete a content item (only if it belongs to the user)
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      'DELETE FROM content WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Content not found or not authorized' });
    }

    res.json({ message: 'Content deleted successfully', id: result.rows[0].id });
  } catch (err) {
    console.error('Delete content error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/content/save — save content
router.post('/save', async (req, res) => {
  const { type, prompt, body, title } = req.body;

  if (!type || !body) {
    return res.status(400).json({ error: 'Type and body are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO content (user_id, type, prompt, body, title)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, type, prompt, body, title, created_at`,
      [req.user.id, type, prompt || '', body, title || '']
    );

    res.status(201).json({ content: result.rows[0] });
  } catch (err) {
    console.error('Save content error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
