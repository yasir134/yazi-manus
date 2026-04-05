# 🚀 Deployment Guide

## Manual GitHub Push Instructions

If you encounter issues with automated GitHub push, follow these steps:

### Option 1: Using GitHub CLI (Recommended)

```bash
# Install GitHub CLI if not already installed
# macOS: brew install gh
# Linux: sudo apt-get install gh
# Windows: choco install gh

# Authenticate with GitHub
gh auth login

# Navigate to your project
cd /path/to/my-agent

# Create repository on GitHub
gh repo create my-agent --private --source=. --remote=origin --push
```

### Option 2: Manual Git Push

```bash
cd /home/ubuntu/my-agent

# Set up remote (replace with your token if needed)
git remote add origin https://github.com/yasir134/my-agent.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### Option 3: Download and Upload

1. Zip the project:
```bash
cd /home/ubuntu
zip -r my-agent.zip my-agent/ -x "my-agent/node_modules/*" "my-agent/.git/*"
```

2. Upload the zip file to GitHub:
   - Go to https://github.com/yasir134/my-agent
   - Click "Upload files"
   - Drag and drop the zip file

## Local Development Setup

### Prerequisites
- Node.js 18+
- npm or pnpm
- SQLite3 (usually pre-installed)

### Installation Steps

```bash
# Clone the repository
git clone https://github.com/yasir134/my-agent.git
cd my-agent

# Install dependencies
pnpm install
# or
npm install

# Create data directory for SQLite
mkdir -p data

# Start development server
pnpm dev
# or
npm run dev
```

The application will be available at `http://localhost:3000`

## Configuration

### 1. Get OpenRouter API Key

1. Visit https://openrouter.ai/keys
2. Create a new API key
3. Copy the key (starts with `sk-or-`)

### 2. First Time Setup

1. Open http://localhost:3000
2. Click "Register" to create an account
3. Go to Settings
4. Paste your OpenRouter API key
5. Set expiration date (optional)
6. Click "Update API Key"

## Production Deployment

### Option 1: Deploy to Heroku

```bash
# Install Heroku CLI
# macOS: brew tap heroku/brew && brew install heroku
# Linux: curl https://cli-assets.heroku.com/install.sh | sh
# Windows: Download from https://devcenter.heroku.com/articles/heroku-cli

# Login to Heroku
heroku login

# Create Heroku app
heroku create my-agent-app

# Set environment variables
heroku config:set JWT_SECRET=your-secret-key
heroku config:set NODE_ENV=production

# Deploy
git push heroku main

# View logs
heroku logs --tail
```

### Option 2: Deploy to Railway

1. Go to https://railway.app
2. Click "New Project"
3. Select "Deploy from GitHub"
4. Connect your GitHub account
5. Select the `my-agent` repository
6. Configure environment variables
7. Deploy

### Option 3: Deploy to Render

1. Go to https://render.com
2. Click "New +"
3. Select "Web Service"
4. Connect GitHub repository
5. Configure:
   - **Build Command**: `pnpm install && pnpm build`
   - **Start Command**: `node server.js`
6. Add environment variables
7. Deploy

### Option 4: Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install

COPY . .

RUN pnpm build

EXPOSE 3000

CMD ["node", "server.js"]
```

Build and run:

```bash
docker build -t my-agent .
docker run -p 3000:3000 -e JWT_SECRET=your-secret my-agent
```

## Environment Variables

### Development
```
PORT=3000
JWT_SECRET=dev-secret-key-change-in-production
NODE_ENV=development
```

### Production
```
PORT=3000
JWT_SECRET=your-production-secret-key
NODE_ENV=production
```

## Database Management

### Backup Database

```bash
# Backup SQLite database
cp data/agents.db data/agents.db.backup.$(date +%Y%m%d_%H%M%S)
```

### Reset Database

```bash
# Remove database (will be recreated on next start)
rm data/agents.db
```

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>
```

### Database Locked

```bash
# Remove lock file
rm data/agents.db-wal
rm data/agents.db-shm
```

### Module Not Found

```bash
# Clear node_modules and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### API Key Not Working

1. Verify the key is valid at https://openrouter.ai/keys
2. Check the key hasn't expired
3. Ensure it has the correct permissions
4. Try updating the key in Settings

## Performance Optimization

### Enable Caching

Add Redis for session caching:

```bash
npm install redis
```

### Database Indexing

Add indexes to frequently queried columns:

```sql
CREATE INDEX idx_agent_user ON agents(user_id);
CREATE INDEX idx_profile_user ON agent_profiles(user_id);
CREATE INDEX idx_message_agent ON agent_messages(agent_id);
```

### Build Optimization

```bash
# Build for production
pnpm build

# Analyze bundle size
npm install -g vite-plugin-visualizer
```

## Monitoring

### View Server Logs

```bash
# Development
pnpm dev

# Production
pm2 logs my-agent
```

### Monitor Database

```bash
# Open SQLite CLI
sqlite3 data/agents.db

# View tables
.tables

# Query data
SELECT COUNT(*) FROM agents;
```

## Security Checklist

- [ ] Change JWT_SECRET in production
- [ ] Use HTTPS in production
- [ ] Enable database encryption
- [ ] Set up firewall rules
- [ ] Regular database backups
- [ ] Monitor API usage
- [ ] Update dependencies regularly
- [ ] Enable rate limiting
- [ ] Set up CORS properly
- [ ] Use environment variables for secrets

## Support

For issues or questions:
1. Check the README.md
2. Review error logs
3. Check GitHub issues
4. Create a new issue with details

---

**Last Updated**: April 2026
