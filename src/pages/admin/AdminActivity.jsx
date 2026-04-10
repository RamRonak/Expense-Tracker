import React, { useState } from 'react';
import Card from '../../components/Card';
import { UserCheck, UserX, LogIn, Settings, CreditCard, ShieldAlert, Info } from 'lucide-react';
import './AdminPages.css';

const activityLog = [
  { id: 1, user: 'Aarav Mehta', action: 'User Logged In', detail: 'IP: 192.168.1.5', time: '2 mins ago', type: 'login', icon: LogIn },
  { id: 2, user: 'System', action: 'Scheduled Backup', detail: 'Database backup completed successfully', time: '15 mins ago', type: 'system', icon: Settings },
  { id: 3, user: 'Ronak Ram', action: 'User Suspended', detail: 'Ananya Bose suspended for TOS violation', time: '1 hour ago', type: 'warning', icon: UserX },
  { id: 4, user: 'Priya Sharma', action: 'Large Transaction', detail: 'Transaction of ₹48,000 flagged for review', time: '2 hours ago', type: 'flag', icon: CreditCard },
  { id: 5, user: 'Vikram Nair', action: 'User Logged In', detail: 'IP: 10.0.0.12', time: '3 hours ago', type: 'login', icon: LogIn },
  { id: 6, user: 'Ronak Ram', action: 'Admin Settings Updated', detail: 'Expense categories modified', time: '5 hours ago', type: 'system', icon: ShieldAlert },
  { id: 7, user: 'Meera Iyer', action: 'New Account Created', detail: 'New user registered with email meera@example.com', time: '8 hours ago', type: 'success', icon: UserCheck },
  { id: 8, user: 'System', action: 'Security Alert', detail: 'Unusual login location detected for USR004', time: '12 hours ago', type: 'warning', icon: ShieldAlert },
  { id: 9, user: 'Karan Gupta', action: 'Profile Updated', detail: 'Name and avatar changed', time: '1 day ago', type: 'info', icon: Info },
  { id: 10, user: 'System', action: 'Scheduled Backup', detail: 'Weekly backup completed', time: '2 days ago', type: 'system', icon: Settings },
  { id: 11, user: 'Sneha Patel', action: 'Account Deactivated', detail: 'User requested account deactivation', time: '3 days ago', type: 'flag', icon: UserX },
  { id: 12, user: 'Aarav Mehta', action: 'Report Exported', detail: 'Monthly financial report downloaded', time: '4 days ago', type: 'info', icon: Info },
];

const typeColors = {
  login: 'activity-login',
  system: 'activity-system',
  warning: 'activity-warning',
  flag: 'activity-flag',
  success: 'activity-success',
  info: 'activity-info',
};

const AdminActivity = () => {
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? activityLog : activityLog.filter(a => a.type === filter.toLowerCase());

  return (
    <div className="admin-page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Activity Log</h1>
          <p className="page-subtitle text-muted">Complete audit trail of all system and user actions</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="activity-filters animate-fade-in">
        {['All', 'Login', 'System', 'Warning', 'Success', 'Flag'].map(f => (
          <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {/* Log list */}
      <div className="activity-list">
        {filtered.map((item, index) => (
          <Card
            key={item.id}
            className={`activity-item animate-fade-in`}
            style={{ animationDelay: `${index * 0.07}s` }}
          >
            <div className="activity-content">
              <div className={`activity-icon-wrap ${typeColors[item.type]}`}>
                <item.icon size={18} />
              </div>
              <div className="activity-body">
                <div className="activity-top">
                  <span className="activity-action">{item.action}</span>
                  <span className="activity-time text-muted">{item.time}</span>
                </div>
                <p className="activity-detail text-muted">{item.detail}</p>
                <span className="activity-user">by <strong>{item.user}</strong></span>
              </div>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="empty-activity text-muted">No activity matches this filter.</div>
        )}
      </div>
    </div>
  );
};

export default AdminActivity;
