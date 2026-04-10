import React from 'react';
import Card from '../Card';
import { Users, Activity, CreditCard } from 'lucide-react';
import './AdminStyles.css';

const GlobalOverview = ({ stats, loading }) => {
  const formatVal = (val) => {
    if (val >= 1000000) return `₹${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `₹${(val / 1000).toFixed(1)}k`;
    return `₹${val || 0}`;
  };

  return (
    <div className="admin-overview-grid">
      <Card className="admin-stat-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="stat-header">
          <div className="stat-icon users">
            <Users size={20} />
          </div>
          <span className="stat-badge positive">Live</span>
        </div>
        <div className="stat-details">
          <p className="text-muted">Total Active Users</p>
          <h3>{loading ? '...' : stats?.totalUsers || 0}</h3>
        </div>
      </Card>

      <Card className="admin-stat-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="stat-header">
          <div className="stat-icon txs">
            <CreditCard size={20} />
          </div>
          <span className="stat-badge positive">Live</span>
        </div>
        <div className="stat-details">
          <p className="text-muted">Transactions Processed</p>
          <h3>{loading ? '...' : stats?.totalTransactions || 0}</h3>
          <p className="text-xs text-muted mt-1">Volume: {loading ? '...' : formatVal(stats?.totalVolume)}</p>
        </div>
      </Card>

      <Card className="admin-stat-card animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <div className="stat-header">
          <div className="stat-icon health">
            <Activity size={20} />
          </div>
          <span className="stat-badge neutral">Stable</span>
        </div>
        <div className="stat-details">
          <p className="text-muted">System Health</p>
          <h3 className="glowing-green">99.9% Uptime</h3>
        </div>
      </Card>
    </div>
  );
};

export default GlobalOverview;
