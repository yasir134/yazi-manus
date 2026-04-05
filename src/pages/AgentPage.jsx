import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';

export default function AgentPage({ user }) {
  const { id } = useParams();
  const [agent, setAgent] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [mode, setMode] = useState('STANDARD');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showTools, setShowTools] = useState(false);
  const [tools, setTools] = useState([]);
  const [showBackup, setShowBackup] = useState(false);
  const [backups, setBackups] = useState([]);

  useEffect(() => {
    fetchAgent();
    fetchMessages();
    fetchTools();
    fetchBackups();
  }, [id]);

  const fetchAgent = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/agents/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAgent(data);
      }
    } catch (error) {
      console.error('Failed to fetch agent:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/agents/${id}/history`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  const fetchTools = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/tools/agent/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTools(data);
      }
    } catch (error) {
      console.error('Failed to fetch tools:', error);
    }
  };

  const fetchBackups = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/backups/agent/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setBackups(data);
      }
    } catch (error) {
      console.error('Failed to fetch backups:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    setSending(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/agents/${id}/message`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: inputMessage,
          mode
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages([
          ...messages,
          { role: 'user', content: inputMessage },
          { role: 'assistant', content: data.response.winner?.content || data.response.topResult?.content }
        ]);
        setInputMessage('');
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleBackupLearning = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/backups', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          agentId: id,
          backupName: `Backup-${new Date().toLocaleString()}`
        })
      });

      if (response.ok) {
        fetchBackups();
        alert('Learning backed up successfully!');
      }
    } catch (error) {
      console.error('Failed to backup learning:', error);
    }
  };

  const handleRestoreBackup = async (backupId) => {
    if (!window.confirm('Restore this backup? This will replace current learning data.')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/backups/${backupId}/restore`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchAgent();
        fetchMessages();
        fetchTools();
        alert('Backup restored successfully!');
      }
    } catch (error) {
      console.error('Failed to restore backup:', error);
    }
  };

  if (loading) {
    return <div className="loading-spinner">Loading agent...</div>;
  }

  if (!agent) {
    return <div className="error-message">Agent not found</div>;
  }

  return (
    <div className="container agent-page">
      <div className="agent-header">
        <h1>{agent.name}</h1>
        <div className="agent-info">
          <span className="badge">{agent.profile_name}</span>
          <span className="badge" data-status={agent.status}>{agent.status}</span>
        </div>
      </div>

      <div className="agent-layout">
        <div className="chat-section">
          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`message message-${msg.role}`}>
                <div className="message-role">{msg.role === 'user' ? 'You' : 'Agent'}</div>
                <div className="message-content">{msg.content}</div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendMessage} className="chat-input-form">
            <div className="mode-selector">
              <label>Mode:</label>
              <select value={mode} onChange={(e) => setMode(e.target.value)}>
                <option value="STANDARD">Standard</option>
                <option value="GODMODE">GODMODE</option>
              </select>
            </div>
            <div className="input-group">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Send a message..."
                disabled={sending}
              />
              <button type="submit" disabled={sending}>
                {sending ? 'Sending...' : 'Send'}
              </button>
            </div>
          </form>
        </div>

        <div className="sidebar">
          <div className="sidebar-section card">
            <h3>Actions</h3>
            <button onClick={handleBackupLearning} className="action-btn">
              💾 Backup Learning
            </button>
            <button onClick={() => setShowBackup(!showBackup)} className="action-btn">
              📂 View Backups ({backups.length})
            </button>
            <button onClick={() => setShowTools(!showTools)} className="action-btn">
              🔧 Tools ({tools.length})
            </button>
          </div>

          {showBackup && (
            <div className="sidebar-section card">
              <h3>Learning Backups</h3>
              {backups.length === 0 ? (
                <p className="empty">No backups yet</p>
              ) : (
                <div className="backups-list">
                  {backups.map(backup => (
                    <div key={backup.id} className="backup-item">
                      <div className="backup-name">{backup.backup_name}</div>
                      <div className="backup-date">{new Date(backup.created_at).toLocaleString()}</div>
                      <button onClick={() => handleRestoreBackup(backup.id)} className="restore-btn">
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {showTools && (
            <div className="sidebar-section card">
              <h3>Tools</h3>
              {tools.length === 0 ? (
                <p className="empty">No tools yet</p>
              ) : (
                <div className="tools-list">
                  {tools.map(tool => (
                    <div key={tool.id} className="tool-item">
                      <div className="tool-name">{tool.name}</div>
                      <div className="tool-type">{tool.tool_type}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .agent-page {
          display: flex;
          flex-direction: column;
          height: calc(100vh - 100px);
        }

        .agent-header {
          margin-bottom: 2rem;
        }

        .agent-info {
          display: flex;
          gap: 1rem;
          margin-top: 1rem;
        }

        .badge {
          display: inline-block;
          padding: 0.5rem 1rem;
          background-color: rgba(0, 255, 0, 0.2);
          border-radius: 4px;
          font-size: 0.9rem;
        }

        .agent-layout {
          display: grid;
          grid-template-columns: 1fr 300px;
          gap: 2rem;
          flex: 1;
          min-height: 0;
        }

        .chat-section {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .chat-messages {
          flex: 1;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          padding: 1rem;
          background-color: rgba(0, 0, 0, 0.2);
          border-radius: 8px;
        }

        .message {
          padding: 1rem;
          border-radius: 8px;
          max-width: 80%;
        }

        .message-user {
          align-self: flex-end;
          background-color: rgba(0, 255, 0, 0.1);
          border: 1px solid rgba(0, 255, 0, 0.3);
        }

        .message-assistant {
          align-self: flex-start;
          background-color: rgba(0, 255, 0, 0.05);
          border: 1px solid rgba(0, 255, 0, 0.2);
        }

        .message-role {
          font-size: 0.8rem;
          opacity: 0.6;
          margin-bottom: 0.25rem;
        }

        .message-content {
          word-wrap: break-word;
        }

        .chat-input-form {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .mode-selector {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        .mode-selector select {
          margin: 0;
          padding: 0.5rem;
          width: auto;
        }

        .input-group {
          display: flex;
          gap: 0.5rem;
        }

        .input-group input {
          flex: 1;
          margin: 0;
        }

        .input-group button {
          margin: 0;
        }

        .sidebar {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          overflow-y: auto;
        }

        .sidebar-section {
          padding: 1rem;
        }

        .sidebar-section h3 {
          margin-top: 0;
          margin-bottom: 1rem;
        }

        .action-btn {
          width: 100%;
          margin-bottom: 0.5rem;
          text-align: left;
        }

        .action-btn:last-child {
          margin-bottom: 0;
        }

        .backups-list,
        .tools-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .backup-item,
        .tool-item {
          padding: 0.75rem;
          background-color: rgba(0, 255, 0, 0.05);
          border: 1px solid rgba(0, 255, 0, 0.2);
          border-radius: 4px;
          font-size: 0.9rem;
        }

        .backup-name,
        .tool-name {
          font-weight: bold;
          margin-bottom: 0.25rem;
        }

        .backup-date,
        .tool-type {
          font-size: 0.8rem;
          opacity: 0.6;
          margin-bottom: 0.5rem;
        }

        .restore-btn {
          width: 100%;
          padding: 0.5rem;
          font-size: 0.85rem;
          margin: 0;
        }

        .empty {
          opacity: 0.6;
          font-size: 0.9rem;
        }

        @media (max-width: 1024px) {
          .agent-layout {
            grid-template-columns: 1fr;
          }

          .sidebar {
            max-height: 300px;
          }
        }
      `}</style>
    </div>
  );
}
