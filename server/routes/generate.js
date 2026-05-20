import express from 'express';
import Anthropic from '@anthropic-ai/sdk';
import pool from '../db/pool.js';
import authMiddleware from '../middleware/auth.js';
import dotenv from 'dotenv';
dotenv.config({ path: '../.env' });

const router = express.Router();
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// POST /api/generate — requires JWT auth
router.post('/', authMiddleware, async (req, res) => {
  const { type, topic } = req.body;

  if (!type || !topic) {
    return res.status(400).json({ error: 'Type and topic are required' });
  }

  const validTypes = ['blog', 'caption', 'email'];
  if (!validTypes.includes(type)) {
    return res.status(400).json({ error: 'Invalid content type. Must be blog, caption, or email' });
  }

  try {
    // Check usage limit
    const userResult = await pool.query(
      'SELECT generations_used, generations_limit FROM users WHERE id = $1',
      [req.user.id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { generations_used, generations_limit } = userResult.rows[0];

    if (generations_used >= generations_limit) {
      return res.status(403).json({
        error: `Monthly generation limit reached (${generations_limit}/${generations_limit}). Please upgrade your plan.`,
      });
    }

    // Build prompt based on content type
    let prompt;
    if (type === 'blog') {
      prompt = `Write a 400-word blog post about "${topic}" with a clear intro, 3 sections, and a conclusion.`;
    } else if (type === 'caption') {
      prompt = `Write 3 Instagram caption options for "${topic}", each under 150 characters with relevant hashtags.`;
    } else if (type === 'email') {
      prompt = `Write a professional email about "${topic}" with subject line, body, and sign-off.`;
    }

    // Call Claude API with streaming and get final message
    const stream = await anthropic.messages.stream({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const message = await stream.getFinalMessage();
    const text = message.content[0].type === 'text' ? message.content[0].text : '';

    // Increment generations_used in DB
    const updatedUser = await pool.query(
      `UPDATE users
       SET generations_used = generations_used + 1
       WHERE id = $1
       RETURNING generations_used, generations_limit`,
      [req.user.id]
    );

    const { generations_used: new_used, generations_limit: limit } = updatedUser.rows[0];

    res.json({
      text,
      generations_used: new_used,
      generations_limit: limit,
    });
  } catch (err) {
    console.error('Generate error:', err);
    res.status(500).json({ error: 'Failed to generate content. Please try again.' });
  }
});

export default router;
