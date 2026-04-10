import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import SummaryWidgets from '../components/SummaryWidgets';
import ExpenseChart from '../components/ExpenseChart';
import RecentTransactions from '../components/RecentTransactions';
import AddTransactionModal from '../components/AddTransactionModal';
import Button from '../components/Button';
import { getTransactionSummary, getTransactions, getCategoryBreakdown } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 });
  const [recentTxns, setRecentTxns] = useState([]);
  const [allTxns, setAllTxns] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [summaryRes, txnsRes, chartRes] = await Promise.all([
        getTransactionSummary(),
        getTransactions('limit=6'), // Limit for recent list
        getTransactions('limit=1000') // Fetch all/many for the chart to aggregate
      ]);
      
      if (summaryRes.success) setSummary(summaryRes);
      if (txnsRes.success) setRecentTxns(txnsRes.transactions);
      if (chartRes.success) setAllTxns(chartRes.transactions);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleTransactionAdded = () => {
    setIsModalOpen(false);
    fetchDashboardData(); // Refresh data
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header animate-fade-in">
        <div>
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-subtitle text-muted">Welcome back, {user.name || 'User'}!</p>
        </div>
        <Button 
          variant="primary" 
          icon={<Plus size={18} />} 
          onClick={() => setIsModalOpen(true)}
        >
          Add Transaction
        </Button>
      </div>

      <SummaryWidgets summary={summary} loading={loading} />

      <div className="dashboard-grid">
        <div className="grid-left">
          <ExpenseChart transactions={allTxns} loading={loading} />
        </div>
        <div className="grid-right">
          <RecentTransactions transactions={recentTxns} loading={loading} />
        </div>
      </div>

      <AddTransactionModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={handleTransactionAdded}
      />
    </div>
  );
};

export default Dashboard;
