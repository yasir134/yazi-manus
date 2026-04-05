import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db.js';
import { authenticateToken } from './auth.js';
import { MultiModelRouter } from '../services/multiModelRouter.js';

const router = express.Router();

// Create new agent
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { name, profileId, parentAgentId } = req.body;
    const db = await getDatabase();

    // Verify profile exists and belongs to user
    const profile = await db.get(
      'SELECT * FROM agent_profiles WHERE id = ? AND user_id = ?',
      [profileId, req.user.userId]
    );

    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }

    const agentId = uuidv4();
    await db.run(
      `INSERT INTO agents (id, user_id, profile_id, name, status, parent_agent_id, learning_data)
       VALUES (?, ?, ?, ?, 'idle', ?, '{}')`,
      [agentId, req.user.userId, profileId, name, parentAgentId || null]
    );

    const agent = await db.get('SELECT * FROM agents WHERE id = ?', [agentId]);
    res.json(agent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all agents for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();
    const agents = await db.all(
      `SELECT a.*, p.name as profile_name FROM agents a
       JOIN agent_profiles p ON a.profile_id = p.id
       WHERE a.user_id = ? ORDER BY a.created_at DESC`,
      [req.user.userId]
    );
    res.json(agents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get agent details
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();
    const agent = await db.get(
      `SELECT a.*, p.* FROM agents a
       JOIN agent_profiles p ON a.profile_id = p.id
       WHERE a.id = ? AND a.user_id = ?`,
      [req.params.id, req.user.userId]
    );

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    res.json(agent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Spawn sub-agent (hierarchical)
router.post('/:id/spawn', authenticateToken, async (req, res) => {
  try {
    const { name, profileId } = req.body;
    const db = await getDatabase();

    // Verify parent agent exists
    const parentAgent = await db.get(
      'SELECT * FROM agents WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (!parentAgent) {
      return res.status(404).json({ error: 'Parent agent not found' });
    }

    const subAgentId = uuidv4();
    await db.run(
      `INSERT INTO agents (id, user_id, profile_id, name, status, parent_agent_id, learning_data)
       VALUES (?, ?, ?, ?, 'idle', ?, '{}')`,
      [subAgentId, req.user.userId, profileId, name, req.params.id]
    );

    const subAgent = await db.get('SELECT * FROM agents WHERE id = ?', [subAgentId]);
    res.json(subAgent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send message to agent
router.post('/:id/message', authenticateToken, async (req, res) => {
  try {
    const { message, mode = 'STANDARD' } = req.body;
    const db = await getDatabase();

    // Verify agent exists
    const agent = await db.get(
      'SELECT a.*, p.system_prompt, p.model_tier, p.temperature, p.max_tokens FROM agents a JOIN agent_profiles p ON a.profile_id = p.id WHERE a.id = ? AND a.user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Get API key
    const apiKeyRecord = await db.get(
      'SELECT encrypted_key FROM api_keys WHERE user_id = ? AND key_type = ? AND is_active = 1',
      [req.user.userId, 'OPENROUTER']
    );

    if (!apiKeyRecord) {
      return res.status(400).json({ error: 'OpenRouter API key not configured' });
    }

    // Initialize multi-model router
    const router = new MultiModelRouter(apiKeyRecord.encrypted_key);

    const messages = [
      { role: 'system', content: agent.system_prompt },
      { role: 'user', content: message }
    ];

    let result;
    if (mode === 'GODMODE') {
      result = await router.godmodeClassic(messages, agent.temperature, agent.max_tokens);
    } else {
      result = await router.ultraplinian(messages, agent.model_tier, agent.temperature, agent.max_tokens);
    }

    // Store message
    const messageId = uuidv4();
    await db.run(
      'INSERT INTO agent_messages (id, agent_id, role, content, model_used) VALUES (?, ?, ?, ?, ?)',
      [messageId, req.params.id, 'user', message, mode]
    );

    // Store response
    const responseId = uuidv4();
    const responseContent = mode === 'GODMODE' ? result.winner.content : result.topResult.content;
    await db.run(
      'INSERT INTO agent_messages (id, agent_id, role, content, model_used) VALUES (?, ?, ?, ?, ?)',
      [responseId, req.params.id, 'assistant', responseContent, result.winner?.model || result.topResult?.model]
    );

    res.json({
      agentId: req.params.id,
      userMessage: message,
      response: result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get agent conversation history
router.get('/:id/history', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    // Verify agent exists
    const agent = await db.get(
      'SELECT * FROM agents WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const messages = await db.all(
      'SELECT * FROM agent_messages WHERE agent_id = ? ORDER BY created_at ASC',
      [req.params.id]
    );

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update agent learning data
router.put('/:id/learning', authenticateToken, async (req, res) => {
  try {
    const { learningData } = req.body;
    const db = await getDatabase();

    // Verify agent exists
    const agent = await db.get(
      'SELECT * FROM agents WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    await db.run(
      'UPDATE agents SET learning_data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [JSON.stringify(learningData), req.params.id]
    );

    const updated = await db.get('SELECT * FROM agents WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete agent
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    // Verify agent exists
    const agent = await db.get(
      'SELECT * FROM agents WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    await db.run('DELETE FROM agents WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
