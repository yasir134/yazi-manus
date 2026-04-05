import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function DashboardPage({ user }) {
  const [agents, setAgents] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateAgent, setShowCreateAgent] = useState(false);
  const [newAgentName, setNewAgentName] = useState('');
  const [selectedProfile, setSelectedProfile] = useState('');

  useEffect(() => {
    fetchAgents();
    fetchProfiles();
  }, []);

  const fetchAgents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/agents', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setAgents(data);
      }
    } catch (error) {
      console.error('Failed to fetch agents:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfiles = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profiles', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setProfiles(data);
      }
    } catch (error) {
      console.error('Failed to fetch profiles:', error);
    }
  };

  const handleCreateAgent = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/agents', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: newAgentName,
          profileId: selectedProfile
        })
      });

      if (response.ok) {
        const newAgent = await response.json();
        setAgents([...agents, newAgent]);
        setNewAgentName('');
        setSelectedProfile('');
        setShowCreateAgent(false);
      }
    } catch (error) {
      console.error('Failed to create agent:', error);
    }
  };

  if (loading) {
    return <div className="loading-spinner">Loading agents...</div>;
  }

  return (
    <div className="container">
      <h1>🤖 Agent Dashboard</h1>

      <div className="dashboard-stats">
        <div className="stat-card card">
          <div className="stat-number">{agents.length}</div>
          <div className="stat-label">Active Agents</div>
        </div>
        <div className="stat-card card">
          <div className="stat-number">{profiles.length}</div>
          <div className="stat-label">Profiles</div>
        </div>
      </div>

      <div className="section">
        <div className="section-header">
          <h2>Your Agents</h2>
          <button onClick={() => setShowCreateAgent(!showCreateAgent)}>
            {showCreateAgent ? 'Cancel' : '+ Create Agent'}
          </button>
        </div>

        {showCreateAgent && (
          <form onSubmit={handleCreateAgent} className="card create-form">
            <input
              type="text"
              placeholder="Agent Name"
              value={newAgentName}
              onChange={(e) => setNewAgentName(e.target.value)}
              required
            />
            <select
              value={selectedProfile}
              onChange={(e) => setSelectedProfile(e.target.value)}
              required
            >
              <option value="">Select Profile</option>
              {profiles.map(profile => (
                <option key={profile.id} value={profile.id}>
                  {profile.name}
                </option>
              ))}
            </select>
            <button type="submit">Create Agent</button>
          </form>
        )}

        <div className="grid">
          {agents.map(agent => (
            <Link key={agent.id} to={`/agent/${agent.id}`} className="agent-card card">
              <h3>{agent.name}</h3>
              <p className="profile-badge">{agent.profile_name}</p>
              <p className="status-badge" data-status={agent.status}>{agent.status}</p>
              <p className="created-date">Created: {new Date(agent.created_at).toLocaleDateString()}</p>
            </Link>
          ))}
        </div>

        {agents.length === 0 && !showCreateAgent && (
          <div className="empty-state card">
            <p>No agents yet. Create one to get started!</p>
          </div>
        )}
      </div>

      <style>{`
        .dashboard-stats {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.5rem;
          margin-bottom: 3rem;
        }

        .stat-card {
          text-align: center;
        }

        .stat-number {
          font-size: 2.5rem;
          font-weight: bold;
          margin-bottom: 0.5rem;
        }

        .stat-label {
          font-size: 0.9rem;
          opacity: 0.7;
        }

        .section {
          margin-bottom: 3rem;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .section-header h2 {
          margin: 0;
        }

        .create-form {
          margin-bottom: 2rem;
        }

        .agent-card {
          text-decoration: none;
          color: inherit;
          cursor: pointer;
        }

        .agent-card h3 {
          margin-bottom: 0.5rem;
        }

        .profile-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          background-color: rgba(0, 255, 0, 0.2);
          border-radius: 4px;
          font-size: 0.85rem;
          margin-bottom: 0.5rem;
        }

        .status-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          background-color: rgba(0, 255, 0, 0.1);
          border-radius: 4px;
          font-size: 0.85rem;
          margin-bottom: 0.5rem;
        }

        .status-badge[data-status="running"] {
          background-color: rgba(0, 255, 0, 0.2);
        }

        .created-date {
          font-size: 0.85rem;
          opacity: 0.6;
          margin-top: 0.5rem;
        }

        .empty-state {
          text-align: center;
          padding: 3rem;
          opacity: 0.6;
        }
      `}</style>
    </div>
  );
}
