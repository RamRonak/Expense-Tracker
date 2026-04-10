import React, { useState } from 'react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { Save, Plus, Trash2, Globe, Bell, Shield, Tag, Database } from 'lucide-react';
import './AdminPages.css';

const categories = ['Food & Dining', 'Transport', 'Utilities', 'Shopping', 'Health', 'Entertainment', 'Education', 'Travel'];

const AdminSettingsPage = () => {
  const [activeTab, setActiveTab] = useState('platform');
  const [catList, setCatList] = useState(categories);
  const [newCat, setNewCat] = useState('');

  const addCategory = () => {
    if (newCat.trim() && !catList.includes(newCat.trim())) {
      setCatList([...catList, newCat.trim()]);
      setNewCat('');
    }
  };

  const removeCategory = (cat) => setCatList(catList.filter(c => c !== cat));

  const tabs = [
    { id: 'platform', label: 'Platform', icon: Globe },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'categories', label: 'Categories', icon: Tag },
    { id: 'database', label: 'Database', icon: Database },
  ];

  return (
    <div className="admin-page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">System Settings</h1>
          <p className="page-subtitle text-muted">Configure platform-wide settings and preferences</p>
        </div>
        <Button variant="primary" icon={<Save size={16} />}>Save Changes</Button>
      </div>

      <div className="admin-settings-layout animate-fade-in">
        {/* Tab Nav */}
        <Card className="admin-settings-nav">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`settings-nav-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <tab.icon size={18} />
              <span>{tab.label}</span>
            </button>
          ))}
        </Card>

        {/* Tab Content */}
        <div className="admin-settings-content">
          {activeTab === 'platform' && (
            <Card className="settings-section animate-fade-in">
              <h3 className="section-title">Platform Settings</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Application Name</label>
                  <input type="text" defaultValue="ExpenseTracker Pro" className="form-input" />
                </div>
                <div className="form-group">
                  <label>Default Currency</label>
                  <select className="form-input">
                    <option>Indian Rupee (₹)</option>
                    <option>US Dollar ($)</option>
                    <option>Euro (€)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date Format</label>
                  <select className="form-input">
                    <option>DD/MM/YYYY</option>
                    <option>MM/DD/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Max Users per Plan</label>
                  <input type="number" defaultValue="500" className="form-input" />
                </div>
              </div>
              <div className="form-group full-width">
                <label>Platform Description</label>
                <textarea className="form-input" rows={3} defaultValue="A premium expense tracking platform for individuals and teams." />
              </div>
              <div className="settings-toggles">
                {['Maintenance Mode', 'Allow New Registrations', 'Email Verification Required'].map(t => (
                  <div key={t} className="toggle-row">
                    <span>{t}</span>
                    <label className="switch">
                      <input type="checkbox" defaultChecked={t !== 'Maintenance Mode'} />
                      <span className="slider"></span>
                    </label>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === 'security' && (
            <Card className="settings-section animate-fade-in">
              <h3 className="section-title">Security Settings</h3>
              <div className="form-grid">
                <div className="form-group">
                  <label>Session Timeout (minutes)</label>
                  <input type="number" defaultValue="30" className="form-input" />
                </div>
                <div className="form-group">
                  <label>Max Login Attempts</label>
                  <input type="number" defaultValue="5" className="form-input" />
                </div>
                <div className="form-group">
                  <label>JWT Token Expiry (hours)</label>
                  <input type="number" defaultValue="24" className="form-input" />
                </div>
                <div className="form-group">
                  <label>Password Min Length</label>
                  <input type="number" defaultValue="8" className="form-input" />
                </div>
              </div>
              <div className="settings-toggles">
                {['Two-Factor Authentication (Global)', 'IP Whitelist Mode', 'Rate Limiting', 'Audit Logging'].map(t => (
                  <div key={t} className="toggle-row">
                    <span>{t}</span>
                    <label className="switch">
                      <input type="checkbox" defaultChecked />
                      <span className="slider"></span>
                    </label>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card className="settings-section animate-fade-in">
              <h3 className="section-title">Notification Settings</h3>
              <div className="settings-toggles">
                {[
                  'Email alerts for new user registrations',
                  'Email alerts for large transactions (>₹50,000)',
                  'System maintenance notifications',
                  'Security incident alerts',
                  'Weekly performance report',
                  'Monthly financial summary',
                ].map(t => (
                  <div key={t} className="toggle-row">
                    <span>{t}</span>
                    <label className="switch">
                      <input type="checkbox" defaultChecked />
                      <span className="slider"></span>
                    </label>
                  </div>
                ))}
              </div>
              <div className="form-group" style={{ marginTop: 24 }}>
                <label>Admin Notification Email</label>
                <input type="email" defaultValue="admin@expensetracker.in" className="form-input" />
              </div>
            </Card>
          )}

          {activeTab === 'categories' && (
            <Card className="settings-section animate-fade-in">
              <h3 className="section-title">Expense Categories</h3>
              <p className="text-muted" style={{ marginBottom: 20, fontSize: '0.875rem' }}>Manage the list of expense categories available to all users.</p>
              <div className="categories-manager">
                {catList.map(cat => (
                  <div key={cat} className="category-chip-row">
                    <span className="category-chip-label">{cat}</span>
                    <button className="icon-action-btn danger" onClick={() => removeCategory(cat)}><Trash2 size={14} /></button>
                  </div>
                ))}
              </div>
              <div className="add-category-row">
                <input
                  type="text"
                  className="form-input"
                  placeholder="New category name..."
                  value={newCat}
                  onChange={e => setNewCat(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addCategory()}
                />
                <Button variant="secondary" icon={<Plus size={16} />} onClick={addCategory}>Add</Button>
              </div>
            </Card>
          )}

          {activeTab === 'database' && (
            <Card className="settings-section animate-fade-in">
              <h3 className="section-title">Database Management</h3>
              <div className="db-info-grid">
                {[
                  { label: 'Database Size', value: '824 MB' },
                  { label: 'Total Records', value: '1,24,738' },
                  { label: 'Last Backup', value: '17 Mar 2026' },
                  { label: 'Backup Frequency', value: 'Daily' },
                ].map(item => (
                  <div key={item.label} className="db-info-card glass-card">
                    <span className="db-info-label text-muted">{item.label}</span>
                    <span className="db-info-value">{item.value}</span>
                  </div>
                ))}
              </div>
              <div className="db-actions">
                <Button variant="secondary" icon={<Database size={16} />}>Create Backup Now</Button>
                <Button variant="secondary">Optimize Tables</Button>
                <Button variant="secondary">View Logs</Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminSettingsPage;
