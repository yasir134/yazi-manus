import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db.js';
import { authenticateToken } from './auth.js';

const router = express.Router();

// Create new tool
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { agentId, name, description, toolType, code, promptTemplate, parameters } = req.body;
    const db = await getDatabase();

    // Verify agent exists and belongs to user
    const agent = await db.get(
      'SELECT * FROM agents WHERE id = ? AND user_id = ?',
      [agentId, req.user.userId]
    );

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const toolId = uuidv4();
    await db.run(
      `INSERT INTO agent_tools (id, agent_id, name, description, tool_type, code, prompt_template, parameters)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [toolId, agentId, name, description, toolType, code || null, promptTemplate || null, JSON.stringify(parameters || {})]
    );

    const tool = await db.get('SELECT * FROM agent_tools WHERE id = ?', [toolId]);
    res.json(tool);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all tools for an agent
router.get('/agent/:agentId', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    // Verify agent exists and belongs to user
    const agent = await db.get(
      'SELECT * FROM agents WHERE id = ? AND user_id = ?',
      [req.params.agentId, req.user.userId]
    );

    if (!agent) {
      return res.status(404).json({ error: 'Agent not found' });
    }

    const tools = await db.all(
      'SELECT * FROM agent_tools WHERE agent_id = ? ORDER BY created_at DESC',
      [req.params.agentId]
    );

    res.json(tools);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tool details
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    const tool = await db.get(
      `SELECT t.* FROM agent_tools t
       JOIN agents a ON t.agent_id = a.id
       WHERE t.id = ? AND a.user_id = ?`,
      [req.params.id, req.user.userId]
    );

    if (!tool) {
      return res.status(404).json({ error: 'Tool not found' });
    }

    res.json(tool);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Execute code-based tool
router.post('/:id/execute', authenticateToken, async (req, res) => {
  try {
    const { input } = req.body;
    const db = await getDatabase();

    const tool = await db.get(
      `SELECT t.* FROM agent_tools t
       JOIN agents a ON t.agent_id = a.id
       WHERE t.id = ? AND a.user_id = ? AND t.tool_type = 'code'`,
      [req.params.id, req.user.userId]
    );

    if (!tool) {
      return res.status(404).json({ error: 'Tool not found or not a code tool' });
    }

    // Execute code in a sandboxed environment (simplified)
    // In production, use a proper sandbox like vm2 or worker threads
    try {
      const func = new Function('input', tool.code);
      const result = func(input);
      
      res.json({
        toolId: req.params.id,
        input,
        output: result,
        success: true
      });
    } catch (execError) {
      res.status(400).json({
        toolId: req.params.id,
        error: execError.message,
        success: false
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update tool
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { name, description, code, promptTemplate, parameters } = req.body;
    const db = await getDatabase();

    const tool = await db.get(
      `SELECT t.* FROM agent_tools t
       JOIN agents a ON t.agent_id = a.id
       WHERE t.id = ? AND a.user_id = ?`,
      [req.params.id, req.user.userId]
    );

    if (!tool) {
      return res.status(404).json({ error: 'Tool not found' });
    }

    await db.run(
      `UPDATE agent_tools 
       SET name = ?, description = ?, code = ?, prompt_template = ?, parameters = ?
       WHERE id = ?`,
      [name || tool.name, description || tool.description, code || tool.code, 
       promptTemplate || tool.prompt_template, JSON.stringify(parameters || JSON.parse(tool.parameters)), req.params.id]
    );

    const updated = await db.get('SELECT * FROM agent_tools WHERE id = ?', [req.params.id]);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete tool
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    const tool = await db.get(
      `SELECT t.* FROM agent_tools t
       JOIN agents a ON t.agent_id = a.id
       WHERE t.id = ? AND a.user_id = ?`,
      [req.params.id, req.user.userId]
    );

    if (!tool) {
      return res.status(404).json({ error: 'Tool not found' });
    }

    await db.run('DELETE FROM agent_tools WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
