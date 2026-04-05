import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import AgentPage from './pages/AgentPage';
import ProfilesPage from './pages/ProfilesPage';
import SettingsPage from './pages/SettingsPage';
import './App.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState('matrix');

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (token) {
      fetchUser(token);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async (token) => {
    try {
      const response = await fetch('/api/auth/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
      } else {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Failed to fetch user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) {
    return <div className="loading-spinner">Loading...</div>;
  }

  return (
    <Router>
      <div className={`app theme-${theme}`}>
        {user && (
          <nav className="navbar">
            <div className="navbar-brand">🤖 Multi-Agent Framework</div>
            <div className="navbar-menu">
              <a href="/dashboard">Dashboard</a>
              <a href="/profiles">Profiles</a>
              <a href="/settings">Settings</a>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
          </nav>
        )}

        <Routes>
          <Route path="/login" element={<LoginPage setUser={setUser} />} />
          <Route path="/dashboard" element={user ? <DashboardPage user={user} /> : <Navigate to="/login" />} />
          <Route path="/agent/:id" element={user ? <AgentPage user={user} /> : <Navigate to="/login" />} />
          <Route path="/profiles" element={user ? <ProfilesPage user={user} /> : <Navigate to="/login" />} />
          <Route path="/settings" element={user ? <SettingsPage user={user} setTheme={setTheme} /> : <Navigate to="/login" />} />
          <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}
