import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db.js';
import { authenticateToken } from './auth.js';

const router = express.Router();

// Create backup of agent learning
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { agentId, backupName } = req.body;
    const db = await getDatabase();

    // Verify agent exists
    const agent = await db.get(
      'SELECT * FROM agents WHERE id = ? AND user_id = ?',
      [agentId, req.user.userId]
    );

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    // Get all agent data
    const agentData = await db.get(
      `SELECT a.*, p.* FROM agents a
       JOIN agent_profiles p ON a.profile_id = p.id
       WHERE a.id = ?`,
      [agentId]
    );

    const messages = await db.all(
      'SELECT * FROM agent_messages WHERE agent_id = ? ORDER BY created_at ASC',
      [agentId]
    );

    const tools = await db.all(
      'SELECT * FROM agent_tools WHERE agent_id = ?',
      [agentId]
    );

    const learningEvents = await db.all(
      'SELECT * FROM learning_events WHERE agent_id = ?',
      [agentId]
    );

    const backupData = {
      agent: agentData,
      messages,
      tools,
      learningEvents,
      backupTimestamp: new Date().toISOString()
    };

    const backupId = uuidv4();
    const backupSize = JSON.stringify(backupData).length;

    await db.run(
      `INSERT INTO learning_backups (id, user_id, agent_id, backup_name, backup_data, backup_size)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [backupId, req.user.userId, agentId, backupName || `Backup-${new Date().toISOString()}`, JSON.stringify(backupData), backupSize]
    );

    const backup = await db.get('SELECT * FROM learning_backups WHERE id = ?', [backupId]);
    res.json(backup);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all backups for user
router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();
    const backups = await db.all(
      'SELECT id, user_id, agent_id, backup_name, backup_size, created_at FROM learning_backups WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.userId]
    );
    res.json(backups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get backups for specific agent
router.get('/agent/:agentId', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    // Verify agent exists
    const agent = await db.get(
      'SELECT * FROM agents WHERE id = ? AND user_id = ?',
      [req.params.agentId, req.user.userId]
    );

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const backups = await db.all(
      'SELECT id, user_id, agent_id, backup_name, backup_size, created_at FROM learning_backups WHERE agent_id = ? ORDER BY created_at DESC',
      [req.params.agentId]
    );

    res.json(backups);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get backup details
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    const backup = await db.get(
      'SELECT * FROM learning_backups WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (!backup) {
      return res.status(404).json({ error: 'Backup not found' });
    }

    res.json({
      ...backup,
      backup_data: JSON.parse(backup.backup_data)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Restore backup
router.post('/:id/restore', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    const backup = await db.get(
      'SELECT * FROM learning_backups WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (!backup) {
      return res.status(404).json({ error: 'Backup not found' });
    }

    const backupData = JSON.parse(backup.backup_data);
    const agentId = backup.agent_id;

    // Clear existing data
    await db.run('DELETE FROM agent_messages WHERE agent_id = ?', [agentId]);
    await db.run('DELETE FROM agent_tools WHERE agent_id = ?', [agentId]);
    await db.run('DELETE FROM learning_events WHERE agent_id = ?', [agentId]);

    // Restore messages
    for (const msg of backupData.messages) {
      await db.run(
        'INSERT INTO agent_messages (id, agent_id, role, content, model_used, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [msg.id, agentId, msg.role, msg.content, msg.model_used, msg.created_at]
      );
    }

    // Restore tools
    for (const tool of backupData.tools) {
      await db.run(
        'INSERT INTO agent_tools (id, agent_id, name, description, tool_type, code, prompt_template, parameters, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        [tool.id, agentId, tool.name, tool.description, tool.tool_type, tool.code, tool.prompt_template, tool.parameters, tool.created_at]
      );
    }

    // Restore learning events
    for (const event of backupData.learningEvents) {
      await db.run(
        'INSERT INTO learning_events (id, agent_id, event_type, event_data, feedback_score, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [event.id, agentId, event.event_type, event.event_data, event.feedback_score, event.created_at]
      );
    }

    // Update agent learning data
    await db.run(
      'UPDATE agents SET learning_data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [backupData.agent.learning_data, agentId]
    );

    res.json({ success: true, message: 'Backup restored successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete backup
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    const backup = await db.get(
      'SELECT * FROM learning_backups WHERE id = ? AND user_id = ?',
      [req.params.id, req.user.userId]
    );

    if (!backup) {
      return res.status(404).json({ error: 'Backup not found' });
    }

    await db.run('DELETE FROM learning_backups WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
