import React, { useState, useRef } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import { User, Bell, Shield, Smartphone } from 'lucide-react';
import { updateUserProfile } from '../services/api';
import './Settings.css';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
  
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const nameParts = (user.name || 'User Name').split(' ');
  const defaultFirstName = nameParts[0];
  const defaultLastName = nameParts.slice(1).join(' ');
  const defaultEmail = user.email || 'user@example.com';
  const initialLetter = defaultFirstName.charAt(0).toUpperCase();

  const [firstName, setFirstName] = useState(defaultFirstName);
  const [lastName, setLastName] = useState(defaultLastName);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [avatarUrl, setAvatarUrl] = useState(user.avatar || null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 800 * 1024) {
        setMessage({ type: 'error', text: 'Image size should be less than 800KB' });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    try {
      const updatedUser = await updateUserProfile({ 
        name: `${firstName} ${lastName}`.trim(),
        avatar: avatarUrl 
      });
      localStorage.setItem('user', JSON.stringify({ ...user, name: updatedUser.name, avatar: updatedUser.avatar }));
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      window.dispatchEvent(new Event('user-profile-updated')); // Optional event for other components
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setLoading(false);
    }
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    window.dispatchEvent(new Event('theme-changed'));
  };

  return (
    <div className="settings-page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Account Settings</h1>
          <p className="page-subtitle text-muted">Manage your profile and preferences.</p>
        </div>
      </div>

      <div className="settings-layout">
        <Card className="settings-sidebar animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <nav className="settings-nav">
            <button 
              className={`settings-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              <User size={18} /> Public Profile
            </button>
            <button 
              className={`settings-nav-btn ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              <Bell size={18} /> Notifications
            </button>
            <button 
              className={`settings-nav-btn ${activeTab === 'security' ? 'active' : ''}`}
              onClick={() => setActiveTab('security')}
            >
              <Shield size={18} /> Security & Privacy
            </button>
            <button 
              className={`settings-nav-btn ${activeTab === 'appearance' ? 'active' : ''}`}
              onClick={() => setActiveTab('appearance')}
            >
              <Smartphone size={18} /> Appearance
            </button>
          </nav>
        </Card>

        <div className="settings-content animate-fade-in" style={{ animationDelay: '0.2s' }}>
          {activeTab === 'profile' && (
            <Card title="Public Profile">
              <div className="profile-section">
                <div className="avatar-upload">
                  <div className="avatar-preview large">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      initialLetter
                    )}
                  </div>
                  <div className="upload-actions">
                    <input 
                      type="file" 
                      accept="image/jpeg, image/png, image/gif" 
                      ref={fileInputRef} 
                      style={{ display: 'none' }} 
                      onChange={handleFileChange} 
                    />
                    <Button variant="secondary" size="sm" onClick={triggerFileInput} type="button">Change Avatar</Button>
                    <p className="text-xs text-muted mt-2">JPG, GIF or PNG. Max size of 800K</p>
                  </div>
                </div>
                
                {message.text && (
                  <div style={{ padding: '10px', marginBottom: '15px', borderRadius: '4px', backgroundColor: message.type === 'success' ? '#2e3d34' : '#4a2525', color: message.type === 'success' ? '#4caf50' : '#f44336' }}>
                    {message.text}
                  </div>
                )}
                <form className="settings-form mt-4" onSubmit={handleProfileSubmit}>
                  <div className="form-row">
                    <div className="input-group">
                      <label>First Name</label>
                      <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
                    </div>
                    <div className="input-group">
                      <label>Last Name</label>
                      <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
                    </div>
                  </div>
                  
                  <div className="input-group">
                    <label>Email Address</label>
                    <input type="email" value={defaultEmail} disabled style={{ opacity: 0.6 }} />
                  </div>
                  
                  <div className="input-group">
                    <label>Bio</label>
                    <textarea rows="4" defaultValue="Premium user of ExpenseTracker." />
                  </div>

                  <div className="form-actions border-top mt-4 pt-4">
                    <Button variant="primary" type="submit" disabled={loading}>
                      {loading ? 'Saving...' : 'Save Changes'}
                    </Button>
                  </div>
                </form>
              </div>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card title="Notification Preferences">
              <div className="preferences-list">
                <div className="preference-item">
                  <div className="pref-info">
                    <h4>Email Digest</h4>
                    <p className="text-xs text-muted">Receive a weekly summary of your expenses.</p>
                  </div>
                  <label className="switch">
                    <input type="checkbox" defaultChecked />
                    <span className="slider round"></span>
                  </label>
                </div>
                <div className="preference-item">
                  <div className="pref-info">
                    <h4>Large Expense Alerts</h4>
                    <p className="text-xs text-muted">Get notified when a transaction exceeds ₹500.</p>
                  </div>
                  <label className="switch">
                    <input type="checkbox" defaultChecked />
                    <span className="slider round"></span>
                  </label>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card title="Security & Privacy">
               <form className="settings-form">
                  <div className="input-group">
                    <label>Current Password</label>
                    <input type="password" placeholder="••••••••" />
                  </div>
                  <div className="form-row">
                    <div className="input-group">
                      <label>New Password</label>
                      <input type="password" placeholder="••••••••" />
                    </div>
                    <div className="input-group">
                      <label>Confirm Password</label>
                      <input type="password" placeholder="••••••••" />
                    </div>
                  </div>
                  <div className="form-actions mt-4">
                    <Button variant="secondary">Update Password</Button>
                  </div>
                </form>
            </Card>
          )}
          
          {activeTab === 'appearance' && (
             <Card title="Appearance">
                <p className="text-muted text-sm mb-4">Customize the appearance of your Expense Tracker.</p>
                <div className="theme-options">
                  <div 
                    className={`theme-card ${theme === 'dark' ? 'active' : ''}`}
                    onClick={() => handleThemeChange('dark')}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="theme-preview dark"></div>
                    <span>Greyish Black (Default)</span>
                  </div>
                  <div 
                    className={`theme-card ${theme === 'light' ? 'active' : ''}`}
                    onClick={() => handleThemeChange('light')}
                    style={{ opacity: 1, cursor: 'pointer' }}
                  >
                    <div className="theme-preview light"></div>
                    <span>Light Mode</span>
                  </div>
                </div>
             </Card>
          )}

        </div>
      </div>
    </div>
  );
};

export default Settings;
