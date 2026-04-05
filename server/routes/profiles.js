import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db.js';
import { authenticateToken } from './auth.js';

const router = express.Router();

// Default profiles
const DEFAULT_PROFILES = [
  {
    name: 'YouTuber',
    description: 'Specialized in content creation, audience analysis, and trend research',
    systemPrompt: 'You are a YouTube content strategist. Help with video ideas, SEO optimization, audience engagement, and content trends. Focus on practical, actionable advice for creators.'
  },
  {
    name: 'CryptoTrader',
    description: 'Focused on cryptocurrency analysis, market trends, and trading strategies',
    systemPrompt: 'You are a cryptocurrency analyst. Provide market analysis, risk assessment, and trading insights. Always emphasize risk management and do not provide financial advice.'
  },
  {
    name: 'Researcher',
    description: 'Expert in academic research, data analysis, and knowledge synthesis',
    systemPrompt: 'You are a research assistant. Help with literature reviews, data analysis, hypothesis formation, and academic writing. Cite sources and maintain academic rigor.'
  },
  {
    name: 'Developer',
    description: 'Specialized in coding, debugging, and software architecture',
    systemPrompt: 'You are an expert software developer. Help with code reviews, debugging, architecture design, and best practices. Provide clean, well-documented code examples.'
  },
  {
    name: 'Writer',
    description: 'Focused on creative and technical writing',
    systemPrompt: 'You are a professional writer. Help with content creation, editing, storytelling, and various writing styles. Adapt tone and style based on the target audience.'
  }
];

// Get all profiles for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();
    const profiles = await db.all(
      'SELECT * FROM agent_profiles WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.userId]
    );
    res.json(profiles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get default profiles
router.get('/default', (req, res) => {
  res.json(DEFAULT_PROFILES);
});

// Create new profile
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, description, systemPrompt, modelTier, temperature, maxTokens } = req.body;
    const db = await getDatabase();

    const profileId = uuidv4();
    await db.run(
      `INSERT INTO agent_profiles (id, user_id, name, description, system_prompt, model_tier, temperature, max_tokens)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [profileId, req.user.userId, name, description, systemPrompt, modelTier || 'STANDARD', temperature || 0.7, maxTokens || 2000]
    );

    const profile = await db.get('SELECT * FROM agent_profiles WHERE id = ?', [profileId]);
    res.json(profile);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update profile
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, description, systemPrompt, modelTier, temperature, maxTokens } = req.body;
    const db = await getDatabase();

    // Verify ownership
    const profile = await db.get(
      'SELECT * FROM agent_profiles WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    await db.run(
      `UPDATE agent_profiles 
       SET name = ?, description = ?, system_prompt = ?, model_tier = ?, temperature = ?, max_tokens = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [name || profile.name, description || profile.description, systemPrompt || profile.system_prompt, 
       modelTier || profile.model_tier, temperature !== undefined ? temperature : profile.temperature, 
       maxTokens || profile.max_tokens, req.params.id]
    );

    const updated = await db.get('SELECT * FROM agent_profiles WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete profile
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    // Verify ownership
    const profile = await db.get(
      'SELECT * FROM agent_profiles WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    await db.run('DELETE FROM agent_profiles WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
