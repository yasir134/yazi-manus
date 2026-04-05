# 🤖 Multi-Agent AI Framework

A powerful web-based framework for building hierarchical AI agents that leverage G0DM0D3's multi-model capabilities. Create agents with different profiles, enable them to spawn sub-agents, persist learning data with backups, and dynamically create tools.

## ✨ Features

- **Hierarchical Agent System**: Master agents can spawn and manage sub-agents
- **Multi-Model AI**: Rebuilt G0DM0D3 logic with 50+ models via OpenRouter
- **Agent Profiles**: Pre-built profiles (YouTuber, CryptoTrader, Researcher, Developer, Writer) + custom profile creation
- **Learning Persistence**: Local SQLite database with timestamped backups for agent learning
- **Dynamic Tool Creation**: Agents can create code-based tools and save effective prompt templates
- **Real-Time Data Access**: Agents can fetch live market data, trends, and other real-time information
- **GODMODE & ULTRAPLINIAN**: Parallel model racing and multi-tier evaluation engines
- **G0DM0D3-Inspired Themes**: Matrix, Hacker, Glyph, and Minimal themes
- **Secure API Key Management**: Update OpenRouter API keys anytime without rebuilding

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/yasir134/my-agent.git
cd my-agent

# Install dependencies
pnpm install
# or
npm install
```

### Configuration

1. Get your OpenRouter API key from [openrouter.ai/keys](https://openrouter.ai/keys)
2. Start the development server
3. Log in or register
4. Go to Settings and add your OpenRouter API key

### Running

```bash
# Development
pnpm dev
# or
npm run dev

# Build for production
pnpm build
# or
npm run build

# Preview production build
pnpm preview
# or
npm run preview
```

The application will be available at `http://localhost:3000`

## 📋 Architecture

### Frontend
- **React 18** with Vite
- **G0DM0D3-inspired themes** (Matrix, Hacker, Glyph, Minimal)
- Real-time agent monitoring dashboard
- Chat interface with multi-model mode selection

### Backend
- **Express.js** server
- **SQLite** database for persistence
- **OpenRouter API** integration for multi-model routing
- JWT-based authentication

### Database Schema
- **users**: User accounts and authentication
- **agent_profiles**: Profile templates (YouTuber, CryptoTrader, etc.)
- **agents**: Individual agent instances with hierarchical relationships
- **agent_tools**: Code-based and prompt-template tools
- **learning_backups**: Timestamped learning backups
- **api_keys**: Secure API key storage
- **agent_messages**: Conversation history
- **learning_events**: Learning events and feedback

## 🎯 Usage

### Creating an Agent

1. Go to Dashboard
2. Click "Create Agent"
3. Name your agent and select a profile
4. Start chatting!

### Agent Profiles

**Built-in Profiles:**
- **YouTuber**: Content creation and audience analysis
- **CryptoTrader**: Cryptocurrency analysis and trading
- **Researcher**: Academic research and data analysis
- **Developer**: Coding and software architecture
- **Writer**: Creative and technical writing

**Custom Profiles:**
Create your own profiles with custom system prompts and model configurations.

### Backup & Restore Learning

1. Open an agent
2. Click "💾 Backup Learning"
3. View all backups in "📂 View Backups"
4. Restore any backup to recover previous learning state

### Dynamic Tool Creation

Agents can create:
- **Code-based tools**: Python/JavaScript functions
- **Prompt templates**: Saved effective prompts for specific tasks

### Multi-Model Modes

- **STANDARD**: Uses ULTRAPLINIAN evaluation engine (24-51 models depending on tier)
- **GODMODE**: Races 5 battle-tested model + prompt combos in parallel

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Agents
- `GET /api/agents` - List all agents
- `POST /api/agents` - Create new agent
- `GET /api/agents/:id` - Get agent details
- `POST /api/agents/:id/message` - Send message to agent
- `GET /api/agents/:id/history` - Get conversation history
- `POST /api/agents/:id/spawn` - Spawn sub-agent
- `PUT /api/agents/:id/learning` - Update learning data

### Profiles
- `GET /api/profiles` - List user profiles
- `POST /api/profiles` - Create profile
- `PUT /api/profiles/:id` - Update profile
- `DELETE /api/profiles/:id` - Delete profile

### Tools
- `GET /api/tools/agent/:agentId` - List agent tools
- `POST /api/tools` - Create tool
- `POST /api/tools/:id/execute` - Execute code tool

### Backups
- `GET /api/backups` - List all backups
- `POST /api/backups` - Create backup
- `GET /api/backups/:id` - Get backup details
- `POST /api/backups/:id/restore` - Restore backup

### API Keys
- `POST /api/api-keys` - Store/update API key
- `GET /api/api-keys/:keyType` - Get key status
- `DELETE /api/api-keys/:keyType` - Delete API key

## 🔐 Security

- Passwords are hashed with bcryptjs
- JWT tokens for session management
- API keys are base64 encoded (use proper encryption in production)
- All sensitive data stored locally in SQLite
- No data sent to external servers except OpenRouter API calls

## 📦 Project Structure

```
my-agent/
├── src/
│   ├── pages/
│   │   ├── LoginPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── AgentPage.jsx
│   │   ├── ProfilesPage.jsx
│   │   └── SettingsPage.jsx
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── server/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── agents.js
│   │   ├── profiles.js
│   │   ├── tools.js
│   │   ├── backups.js
│   │   └── apiKeys.js
│   ├── services/
│   │   └── multiModelRouter.js
│   └── db.js
├── server.js
├── package.json
├── vite.config.js
├── index.html
└── README.md
```

## 🛠 Development

### Adding New Features

1. Create database schema changes in `server/db.js`
2. Add API routes in `server/routes/`
3. Create React components in `src/pages/`
4. Update styling in `src/App.css`

### Testing

```bash
pnpm test
# or
npm test
```

## 🚀 Deployment

### Local Deployment
```bash
pnpm build
pnpm preview
```

### Production Deployment
1. Build the project: `pnpm build`
2. Deploy `dist/` folder to your hosting
3. Set up Node.js server for API endpoints
4. Configure environment variables

## 📝 Environment Variables

```
PORT=3000
JWT_SECRET=your-secret-key-change-in-production
NODE_ENV=production
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📜 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🙏 Acknowledgments

- Inspired by [G0DM0D3](https://github.com/elder-plinius/G0DM0D3) for multi-model routing
- Inspired by [Agent-Zero](https://github.com/agent0ai/agent-zero) for hierarchical agent architecture
- Powered by [OpenRouter](https://openrouter.ai) for multi-model access

## 📞 Support

For issues, questions, or suggestions, please open an issue on GitHub.

---

**Made with 🖤 for AI enthusiasts and builders**
