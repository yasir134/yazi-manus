import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeDatabase } from './server/db.js';
import authRoutes from './server/routes/auth.js';
import agentRoutes from './server/routes/agents.js';
import profileRoutes from './server/routes/profiles.js';
import toolRoutes from './server/routes/tools.js';
import backupRoutes from './server/routes/backups.js';
import apiKeyRoutes from './server/routes/apiKeys.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static files
app.use(express.static(path.join(__dirname, 'dist')));

// Initialize database
await initializeDatabase();

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/tools', toolRoutes);
app.use('/api/backups', backupRoutes);
app.use('/api/api-keys', apiKeyRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Multi-Agent Framework running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:${PORT}`);
});
