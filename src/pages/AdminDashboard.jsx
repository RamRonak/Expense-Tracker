import React, { useState, useEffect } from 'react';
import GlobalOverview from '../components/admin/GlobalOverview';
import SystemAnalyticsChart from '../components/admin/SystemAnalyticsChart';
import { getAdminStats, getAdminTransactions } from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setLoading(true);
        const [statsRes, txnsRes] = await Promise.all([
          getAdminStats(),
          getAdminTransactions('limit=500') // fetch recent for charting
        ]);
        
        if (statsRes.success) setStats(statsRes.data);
        if (txnsRes.success) setTransactions(txnsRes.transactions);
      } catch (err) {
        console.error('Failed to load admin dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  return (
    <div className="dashboard-container">
      <div className="dashboard-header animate-fade-in">
        <div>
          <h1 className="page-title">Admin Overview</h1>
          <p className="page-subtitle text-muted">System-wide Performance at a Glance</p>
        </div>
      </div>

      <GlobalOverview stats={stats} loading={loading} />
      
      <SystemAnalyticsChart transactions={transactions} loading={loading} />
    </div>
  );
};

export default AdminDashboard;
