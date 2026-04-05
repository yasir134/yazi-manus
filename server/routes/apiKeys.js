import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../db.js';
import { authenticateToken } from './auth.js';

const router = express.Router();

// Simple encryption/decryption (use proper encryption in production)
function encryptKey(key) {
  return Buffer.from(key).toString('base64');
}

function decryptKey(encrypted) {
  return Buffer.from(encrypted, 'base64').toString('utf-8');
}

// Store or update API key
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { keyType, key, expiresAt } = req.body;
    const db = await getDatabase();

    // Check if key already exists
    const existing = await db.get(
      'SELECT id FROM api_keys WHERE user_id = ? AND key_type = ?',
      [req.user.userId, keyType]
    );

    const encryptedKey = encryptKey(key);
    const keyId = existing?.id || uuidv4();

    if (existing) {
      await db.run(
        'UPDATE api_keys SET encrypted_key = ?, expires_at = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [encryptedKey, expiresAt || null, keyId]
      );
    } else {
      await db.run(
        'INSERT INTO api_keys (id, user_id, key_type, encrypted_key, expires_at) VALUES (?, ?, ?, ?, ?)',
        [keyId, req.user.userId, keyType, encryptedKey, expiresAt || null]
      );
    }

    res.json({
      id: keyId,
      keyType,
      expiresAt: expiresAt || null,
      message: 'API key saved successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get API key status (without exposing the key)
router.get('/:keyType', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    const apiKey = await db.get(
      'SELECT id, key_type, expires_at, is_active, created_at, updated_at FROM api_keys WHERE user_id = ? AND key_type = ?',
      [req.user.userId, req.params.keyType]
    );

    if (!apiKey) {
      return res.json({ exists: false });
    }

    const isExpired = apiKey.expires_at && new Date(apiKey.expires_at) < new Date();

    res.json({
      exists: true,
      keyType: apiKey.key_type,
      expiresAt: apiKey.expires_at,
      isExpired,
      isActive: apiKey.is_active && !isExpired,
      createdAt: apiKey.created_at,
      updatedAt: apiKey.updated_at
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all API keys (without exposing the keys)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    const apiKeys = await db.all(
      'SELECT id, key_type, expires_at, is_active, created_at, updated_at FROM api_keys WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.userId]
    );

    const keysWithStatus = apiKeys.map(key => ({
      ...key,
      isExpired: key.expires_at && new Date(key.expires_at) < new Date(),
      isActive: key.is_active && !(key.expires_at && new Date(key.expires_at) < new Date())
    }));

    res.json(keysWithStatus);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete API key
router.delete('/:keyType', authenticateToken, async (req, res) => {
  try {
    const db = await getDatabase();

    const apiKey = await db.get(
      'SELECT id FROM api_keys WHERE user_id = ? AND key_type = ?',
      [req.user.userId, req.params.keyType]
    );

    if (!apiKey) {
      return res.status(404).json({ error: 'API key not found' });
    }

    await db.run('DELETE FROM api_keys WHERE id = ?', [apiKey.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
