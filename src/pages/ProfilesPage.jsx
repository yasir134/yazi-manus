import React, { useState, useEffect } from 'react';

export default function ProfilesPage({ user }) {
  const [profiles, setProfiles] = useState([]);
  const [defaultProfiles, setDefaultProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    systemPrompt: '',
    modelTier: 'STANDARD',
    temperature: 0.7,
    maxTokens: 2000
  });

  useEffect(() => {
    fetchProfiles();
    fetchDefaultProfiles();
  }, []);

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
    } finally {
      setLoading(false);
    }
  };

  const fetchDefaultProfiles = async () => {
    try {
      const response = await fetch('/api/profiles/default');
      if (response.ok) {
        const data = await response.json();
        setDefaultProfiles(data);
      }
    } catch (error) {
      console.error('Failed to fetch default profiles:', error);
    }
  };

  const handleCreateProfile = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/profiles', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        const newProfile = await response.json();
        setProfiles([...profiles, newProfile]);
        setFormData({
          name: '',
          description: '',
          systemPrompt: '',
          modelTier: 'STANDARD',
          temperature: 0.7,
          maxTokens: 2000
        });
        setShowCreate(false);
      }
    } catch (error) {
      console.error('Failed to create profile:', error);
    }
  };

  const handleDeleteProfile = async (profileId) => {
    if (!window.confirm('Delete this profile?')) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/profiles/${profileId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        setProfiles(profiles.filter(p => p.id !== profileId));
      }
    } catch (error) {
      console.error('Failed to delete profile:', error);
    }
  };

  if (loading) {
    return <div className="loading-spinner">Loading profiles...</div>;
  }

  return (
    <div className="container">
      <h1>📋 Agent Profiles</h1>

      <div className="profiles-section">
        <div className="section-header">
          <h2>Default Profiles</h2>
        </div>
        <div className="grid">
          {defaultProfiles.map(profile => (
            <div key={profile.name} className="profile-card card">
              <h3>{profile.name}</h3>
              <p>{profile.description}</p>
              <p className="system-prompt">{profile.systemPrompt}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="profiles-section">
        <div className="section-header">
          <h2>Your Custom Profiles</h2>
          <button onClick={() => setShowCreate(!showCreate)}>
            {showCreate ? 'Cancel' : '+ Create Profile'}
          </button>
        </div>

        {showCreate && (
          <form onSubmit={handleCreateProfile} className="card create-form">
            <input
              type="text"
              placeholder="Profile Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <textarea
              placeholder="System Prompt"
              value={formData.systemPrompt}
              onChange={(e) => setFormData({ ...formData, systemPrompt: e.target.value })}
              rows="4"
              required
            />
            <select
              value={formData.modelTier}
              onChange={(e) => setFormData({ ...formData, modelTier: e.target.value })}
            >
              <option value="FAST">FAST (10 models)</option>
              <option value="STANDARD">STANDARD (24 models)</option>
              <option value="SMART">SMART (36 models)</option>
              <option value="POWER">POWER (45 models)</option>
              <option value="ULTRA">ULTRA (51 models)</option>
            </select>
            <div className="form-row">
              <div className="form-group">
                <label>Temperature</label>
                <input
                  type="number"
                  min="0"
                  max="2"
                  step="0.1"
                  value={formData.temperature}
                  onChange={(e) => setFormData({ ...formData, temperature: parseFloat(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label>Max Tokens</label>
                <input
                  type="number"
                  min="100"
                  max="10000"
                  value={formData.maxTokens}
                  onChange={(e) => setFormData({ ...formData, maxTokens: parseInt(e.target.value) })}
                />
              </div>
            </div>
            <button type="submit">Create Profile</button>
          </form>
        )}

        <div className="grid">
          {profiles.map(profile => (
            <div key={profile.id} className="profile-card card">
              <h3>{profile.name}</h3>
              <p>{profile.description}</p>
              <div className="profile-meta">
                <span className="badge">{profile.model_tier}</span>
                <span className="badge">Temp: {profile.temperature}</span>
              </div>
              <button
                onClick={() => handleDeleteProfile(profile.id)}
                className="delete-btn"
              >
                Delete
              </button>
            </div>
          ))}
        </div>

        {profiles.length === 0 && !showCreate && (
          <div className="empty-state card">
            <p>No custom profiles yet. Create one to get started!</p>
          </div>
        )}
      </div>

      <style>{`
        .profiles-section {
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

        .profile-card {
          position: relative;
        }

        .profile-card h3 {
          margin-top: 0;
          margin-bottom: 0.5rem;
        }

        .profile-card p {
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
        }

        .system-prompt {
          opacity: 0.6;
          font-size: 0.85rem;
          max-height: 60px;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .profile-meta {
          display: flex;
          gap: 0.5rem;
          margin-bottom: 1rem;
          flex-wrap: wrap;
        }

        .delete-btn {
          width: 100%;
          background-color: rgba(255, 100, 100, 0.3);
          border: 1px solid rgba(255, 100, 100, 0.5);
          color: inherit;
          padding: 0.5rem;
        }

        .delete-btn:hover {
          background-color: rgba(255, 100, 100, 0.5);
        }

        .create-form {
          margin-bottom: 2rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          margin-bottom: 0.5rem;
          font-size: 0.9rem;
          font-weight: bold;
        }

        .form-group input {
          margin: 0;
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
