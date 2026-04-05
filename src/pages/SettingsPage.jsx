import React, { useState, useEffect } from 'react';

export default function SettingsPage({ user, setTheme }) {
  const [apiKey, setApiKey] = useState('');
  const [apiKeyStatus, setApiKeyStatus] = useState(null);
  const [expiresAt, setExpiresAt] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [currentTheme, setCurrentTheme] = useState('matrix');

  useEffect(() => {
    fetchApiKeyStatus();
  }, []);

  const fetchApiKeyStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/api-keys/OPENROUTER', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setApiKeyStatus(data);
        if (data.expiresAt) {
          setExpiresAt(data.expiresAt.split('T')[0]);
        }
      }
    } catch (error) {
      console.error('Failed to fetch API key status:', error);
    }
  };

  const handleSaveApiKey = async (e) => {
    e.preventDefault();
    if (!apiKey.trim()) {
      setMessage('Please enter an API key');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/api-keys', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          keyType: 'OPENROUTER',
          key: apiKey,
          expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null
        })
      });

      if (response.ok) {
        setMessage('✅ API key saved successfully!');
        setApiKey('');
        fetchApiKeyStatus();
      } else {
        const data = await response.json();
        setMessage(`❌ ${data.error || 'Failed to save API key'}`);
      }
    } catch (error) {
      setMessage(`❌ ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const handleThemeChange = (theme) => {
    setCurrentTheme(theme);
    setTheme(theme);
    localStorage.setItem('theme', theme);
  };

  return (
    <div className="container">
      <h1>⚙️ Settings</h1>

      <div className="settings-grid">
        {/* API Key Section */}
        <div className="settings-card card">
          <h2>🔑 OpenRouter API Key</h2>
          
          {apiKeyStatus && (
            <div className="status-info">
              <p>
                <strong>Status:</strong> {' '}
                <span className={apiKeyStatus.isActive ? 'status-active' : 'status-inactive'}>
                  {apiKeyStatus.isActive ? '✅ Active' : '❌ Inactive'}
                </span>
              </p>
              {apiKeyStatus.expiresAt && (
                <p>
                  <strong>Expires:</strong> {new Date(apiKeyStatus.expiresAt).toLocaleDateString()}
                  {apiKeyStatus.isExpired && <span className="expired"> (EXPIRED)</span>}
                </p>
              )}
              {apiKeyStatus.createdAt && (
                <p>
                  <strong>Created:</strong> {new Date(apiKeyStatus.createdAt).toLocaleDateString()}
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleSaveApiKey}>
            <input
              type="password"
              placeholder="Enter your OpenRouter API key (sk-or-...)"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <input
              type="date"
              placeholder="Expiration date (optional)"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Update API Key'}
            </button>
          </form>

          {message && <div className="message">{message}</div>}

          <div className="info-box">
            <p>💡 <strong>Tip:</strong> Your API key is stored securely in the local database and never sent to external servers.</p>
            <p>🔄 <strong>Expiration:</strong> You can update your key anytime when it expires.</p>
            <p>🌐 <strong>Get a key:</strong> Visit <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer">openrouter.ai/keys</a></p>
          </div>
        </div>

        {/* Theme Section */}
        <div className="settings-card card">
          <h2>🎨 Theme</h2>
          <p>Choose your preferred interface theme:</p>

          <div className="theme-options">
            <div
              className={`theme-option ${currentTheme === 'matrix' ? 'active' : ''}`}
              onClick={() => handleThemeChange('matrix')}
            >
              <div className="theme-preview matrix-preview"></div>
              <p>Matrix</p>
            </div>
            <div
              className={`theme-option ${currentTheme === 'hacker' ? 'active' : ''}`}
              onClick={() => handleThemeChange('hacker')}
            >
              <div className="theme-preview hacker-preview"></div>
              <p>Hacker</p>
            </div>
            <div
              className={`theme-option ${currentTheme === 'glyph' ? 'active' : ''}`}
              onClick={() => handleThemeChange('glyph')}
            >
              <div className="theme-preview glyph-preview"></div>
              <p>Glyph</p>
            </div>
            <div
              className={`theme-option ${currentTheme === 'minimal' ? 'active' : ''}`}
              onClick={() => handleThemeChange('minimal')}
            >
              <div className="theme-preview minimal-preview"></div>
              <p>Minimal</p>
            </div>
          </div>
        </div>

        {/* Account Section */}
        <div className="settings-card card">
          <h2>👤 Account</h2>
          <div className="account-info">
            <p><strong>Username:</strong> {user.username}</p>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Member Since:</strong> {new Date(user.created_at).toLocaleDateString()}</p>
          </div>
        </div>

        {/* About Section */}
        <div className="settings-card card">
          <h2>ℹ️ About</h2>
          <p><strong>Multi-Agent AI Framework</strong></p>
          <p>Version: 1.0.0</p>
          <p>A powerful framework for building hierarchical AI agents with learning persistence and dynamic tool creation.</p>
          <p>Powered by OpenRouter and G0DM0D3's multi-model logic.</p>
        </div>
      </div>

      <style>{`
        .settings-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
          gap: 2rem;
        }

        .settings-card {
          padding: 2rem;
        }

        .settings-card h2 {
          margin-top: 0;
          margin-bottom: 1.5rem;
          font-size: 1.3rem;
        }

        .status-info {
          background-color: rgba(0, 255, 0, 0.05);
          border: 1px solid rgba(0, 255, 0, 0.2);
          padding: 1rem;
          border-radius: 4px;
          margin-bottom: 1.5rem;
          font-size: 0.9rem;
        }

        .status-info p {
          margin: 0.5rem 0;
        }

        .status-active {
          color: #00ff00;
          font-weight: bold;
        }

        .status-inactive {
          color: #ff6666;
          font-weight: bold;
        }

        .expired {
          color: #ff6666;
          font-weight: bold;
        }

        .message {
          margin-top: 1rem;
          padding: 0.75rem;
          border-radius: 4px;
          background-color: rgba(0, 255, 0, 0.1);
          border: 1px solid rgba(0, 255, 0, 0.3);
          font-size: 0.9rem;
        }

        .info-box {
          background-color: rgba(0, 255, 0, 0.05);
          border: 1px solid rgba(0, 255, 0, 0.2);
          padding: 1rem;
          border-radius: 4px;
          margin-top: 1.5rem;
          font-size: 0.85rem;
        }

        .info-box p {
          margin: 0.5rem 0;
        }

        .info-box a {
          color: inherit;
          text-decoration: underline;
        }

        .theme-options {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }

        .theme-option {
          cursor: pointer;
          text-align: center;
          padding: 1rem;
          border: 2px solid transparent;
          border-radius: 8px;
          transition: all 0.3s;
        }

        .theme-option:hover {
          border-color: rgba(0, 255, 0, 0.5);
        }

        .theme-option.active {
          border-color: rgba(0, 255, 0, 0.8);
          background-color: rgba(0, 255, 0, 0.1);
        }

        .theme-preview {
          width: 100%;
          height: 60px;
          border-radius: 4px;
          margin-bottom: 0.5rem;
        }

        .matrix-preview {
          background: linear-gradient(135deg, #0a0e27 0%, #00ff00 100%);
        }

        .hacker-preview {
          background: linear-gradient(135deg, #1a1a1a 0%, #ff6600 100%);
        }

        .glyph-preview {
          background: linear-gradient(135deg, #1a0a2e 0%, #b19cd9 100%);
        }

        .minimal-preview {
          background: linear-gradient(135deg, #f5f5f5 0%, #333 100%);
        }

        .account-info {
          background-color: rgba(0, 255, 0, 0.05);
          border: 1px solid rgba(0, 255, 0, 0.2);
          padding: 1rem;
          border-radius: 4px;
        }

        .account-info p {
          margin: 0.5rem 0;
          font-size: 0.9rem;
        }

        @media (max-width: 768px) {
          .settings-grid {
            grid-template-columns: 1fr;
          }

          .theme-options {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
