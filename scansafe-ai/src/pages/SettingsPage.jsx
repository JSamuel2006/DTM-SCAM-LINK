import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Bell, Shield, Moon, FileText, ChevronRight, LogOut, Check, X } from 'lucide-react';
import API_BASE from '../api';

const Toggle = ({ active, onToggle }) => (
  <button 
    onClick={onToggle}
    className={`w-12 h-6 rounded-full transition-colors duration-300 relative ${active ? 'bg-primary shadow-[0_0_10px_rgba(14,165,233,0.5)]' : 'bg-slate-700'}`}
  >
    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform duration-300 ${active ? 'translate-x-7' : 'translate-x-1'}`}></div>
  </button>
);

const SettingsSection = ({ title, children }) => (
  <div className="mb-8">
    <h3 className="text-lg font-bold text-white mb-4 px-2">{title}</h3>
    <div className="glass-card divide-y divide-slate-700/50">
      {children}
    </div>
  </div>
);

const SettingsRow = ({ icon: Icon, label, defaultState, type = 'toggle' }) => {
  const [active, setActive] = useState(defaultState);

  return (
    <div className="flex items-center justify-between p-4 hover:bg-slate-800/30 transition-colors">
      <div className="flex items-center gap-4">
        <div className="p-2 bg-slate-800 rounded-lg">
          <Icon className="w-5 h-5 text-neon" />
        </div>
        <span className="text-slate-200 font-medium">{label}</span>
      </div>
      {type === 'toggle' ? (
        <Toggle active={active} onToggle={() => setActive(!active)} />
      ) : (
        <ChevronRight className="w-5 h-5 text-slate-500" />
      )}
    </div>
  );
};

const SettingsPage = () => {
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Load user from localStorage
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const [editName, setEditName] = useState(storedUser.name || 'User');
  const [editEmail, setEditEmail] = useState(storedUser.email || '');
  const [userName, setUserName] = useState(storedUser.name || 'User');
  const [userEmail, setUserEmail] = useState(storedUser.email || '');

  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel — revert fields
      setEditName(userName);
      setEditEmail(userEmail);
    }
    setIsEditing(!isEditing);
    setMessage('');
  };

  const handleSave = async () => {
    if (!editName.trim() || !editEmail.trim()) {
      setMessage('Name and email are required.');
      return;
    }

    setSaving(true);
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${API_BASE}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: editName.trim(), email: editEmail.trim() })
      });

      const data = await response.json();

      if (response.ok) {
        // Update localStorage and state
        const updatedUser = { ...storedUser, name: editName.trim(), email: editEmail.trim() };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUserName(editName.trim());
        setUserEmail(editEmail.trim());
        setIsEditing(false);
        setMessage('Profile updated successfully!');
        setTimeout(() => setMessage(''), 3000);
      } else {
        setMessage(data.message || 'Failed to update profile.');
      }
    } catch (err) {
      setMessage('Could not connect to server.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    // Clear any other auth state if necessary, then redirect
    navigate('/');
    window.location.reload(); // Force a full state reset
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-3xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Settings</h2>
        <p className="text-slate-400">Manage your account preferences and application settings.</p>
      </div>

      <div className="glass-card p-6 mb-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-primary to-neon p-0.5">
              <div className="w-full h-full bg-slate-900 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-white" />
              </div>
            </div>
            {!isEditing ? (
              <div>
                <h3 className="text-xl font-bold text-white">{userName}</h3>
                <p className="text-slate-400 text-sm">{userEmail}</p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-primary transition-colors w-56"
                  placeholder="Name"
                />
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-1.5 text-white text-sm focus:outline-none focus:border-primary transition-colors w-56"
                  placeholder="Email"
                />
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 bg-primary hover:bg-primary/80 text-white rounded-lg transition-colors flex items-center gap-1.5 text-sm font-medium disabled:opacity-50"
                >
                  <Check className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={handleEditToggle}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors flex items-center gap-1.5 text-sm border border-slate-700"
                >
                  <X className="w-4 h-4" />
                  Cancel
                </button>
              </>
            ) : (
              <button
                onClick={handleEditToggle}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-700"
              >
                Edit Profile
              </button>
            )}
          </div>
        </div>
        {message && (
          <p className={`mt-3 text-sm ${message.includes('success') ? 'text-safe' : 'text-danger'}`}>
            {message}
          </p>
        )}
      </div>

      <SettingsSection title="Preferences">
        <SettingsRow icon={Bell} label="Push Notifications" defaultState={true} />
        <SettingsRow icon={Moon} label="Dark Mode" defaultState={true} />
        <SettingsRow icon={Shield} label="Aggressive Threat Blocking" defaultState={false} />
      </SettingsSection>

      <SettingsSection title="Legal & Policies">
        <SettingsRow icon={FileText} label="Privacy Policy" type="link" />
        <SettingsRow icon={FileText} label="Terms of Service" type="link" />
        <SettingsRow icon={FileText} label="Ethics & Inclusivity" type="link" />
      </SettingsSection>

      <button 
        onClick={handleSignOut}
        className="w-full py-4 glass-card text-danger hover:bg-danger/10 hover:border-danger/30 transition-colors flex items-center justify-center gap-2 font-medium"
      >
        <LogOut className="w-5 h-5" />
        Sign Out
      </button>
    </div>
  );
};

export default SettingsPage;
