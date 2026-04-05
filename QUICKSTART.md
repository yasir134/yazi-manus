# ⚡ Quick Start Guide

## 5-Minute Setup

### Step 1: Install Dependencies (2 minutes)

```bash
cd my-agent
pnpm install
```

### Step 2: Get OpenRouter API Key (1 minute)

1. Go to https://openrouter.ai/keys
2. Create a new API key
3. Copy the key (starts with `sk-or-`)

### Step 3: Start the Server (1 minute)

```bash
pnpm dev
```

You'll see:
```
🚀 Multi-Agent Framework running on port 3000
📊 Dashboard: http://localhost:3000
```

### Step 4: Access the Dashboard (1 minute)

1. Open http://localhost:3000 in your browser
2. Click "Register"
3. Create an account
4. Go to Settings
5. Add your OpenRouter API key
6. Click "Update API Key"

## First Agent in 2 Minutes

### Create Your First Agent

1. Go to Dashboard
2. Click "+ Create Agent"
3. Enter name: "My First Agent"
4. Select profile: "Researcher"
5. Click "Create Agent"

### Chat with Your Agent

1. Click on your agent
2. Type a message: "What is machine learning?"
3. Select mode: "STANDARD" (or try "GODMODE")
4. Click "Send"
5. Wait for the response!

## Understanding Agent Profiles

| Profile | Best For | Use Case |
|---------|----------|----------|
| **YouTuber** | Content creation | Video ideas, SEO, trends |
| **CryptoTrader** | Market analysis | Trading strategies, risk |
| **Researcher** | Academic work | Literature review, data |
| **Developer** | Coding tasks | Debugging, architecture |
| **Writer** | Writing projects | Content, editing, stories |

## Key Features to Try

### 🤖 GODMODE Mode
- Races 5 models in parallel
- Picks the best response
- Try it: Select "GODMODE" before sending a message

### 💾 Backup Learning
- Click "💾 Backup Learning" to save agent state
- Restore anytime from "📂 View Backups"
- Perfect for preserving agent progress

### 🔧 Create Custom Profiles
1. Go to "Profiles"
2. Click "+ Create Profile"
3. Add name, description, system prompt
4. Select model tier (FAST, STANDARD, SMART, POWER, ULTRA)
5. Adjust temperature and tokens
6. Create agents with your custom profile

### 🎨 Change Theme
1. Go to Settings
2. Click on a theme: Matrix, Hacker, Glyph, or Minimal
3. Refresh the page to see changes

## Common Tasks

### Update API Key
Settings → Enter new key → Click "Update API Key"

### Create Sub-Agent
(Coming soon) Agents will be able to spawn sub-agents

### Export Conversation
(Coming soon) Download chat history as JSON

### Create Custom Tool
(Coming soon) Agents will create code-based tools

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Enter` | Send message |
| `Esc` | Close modal |
| `Ctrl+K` | Search agents |

## Troubleshooting

### "API key not configured"
- Go to Settings
- Add your OpenRouter API key
- Make sure it's not expired

### "Port 3000 already in use"
```bash
# Use different port
PORT=3001 pnpm dev
```

### "Database locked"
```bash
# Remove lock files
rm data/agents.db-wal data/agents.db-shm
```

### "Module not found"
```bash
# Reinstall dependencies
rm -rf node_modules
pnpm install
```

## Next Steps

1. **Explore Profiles** - Try different agent profiles
2. **Test GODMODE** - See parallel model racing in action
3. **Create Backups** - Save your agent's learning
4. **Customize** - Create your own profiles and themes
5. **Deploy** - See DEPLOYMENT.md for production setup

## API Endpoints Cheat Sheet

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"user","email":"user@example.com","password":"pass"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"pass"}'

# Create Agent
curl -X POST http://localhost:3000/api/agents \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Agent1","profileId":"PROFILE_ID"}'

# Send Message
curl -X POST http://localhost:3000/api/agents/AGENT_ID/message \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"message":"Hello","mode":"STANDARD"}'
```

## Need Help?

- 📖 See README.md for full documentation
- 🚀 See DEPLOYMENT.md for production setup
- 🐛 Check GitHub Issues
- 💬 Create a new issue with details

---

**Happy Agent Building! 🚀**
