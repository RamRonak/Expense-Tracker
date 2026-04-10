import React from 'react';
import Card from './Card';
import { TrendingUp, TrendingDown, IndianRupee } from 'lucide-react';
import './SummaryWidgets.css';

const SummaryWidgets = ({ summary, loading }) => {
  const formatVal = (val) => {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(val || 0);
  };

  return (
    <div className="summary-widgets">
      <Card className="widget-card balance-card animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="widget-icon primary">
          <IndianRupee size={24} />
        </div>
        <div className="widget-info">
          <div className="widget-content">
            <p className="widget-label">Total Balance</p>
            <h3 className="widget-value">{loading ? '...' : formatVal(summary?.balance)}</h3>
          </div>
        </div>
      </Card>

      <Card className="widget-card income-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="widget-icon success">
          <TrendingUp size={24} />
        </div>
        <div className="widget-info">
          <div className="widget-content">
            <p className="widget-label">Total Income</p>
            <h3 className="widget-value glowing-green">{loading ? '...' : formatVal(summary?.income)}</h3>
          </div>
        </div>
      </Card>

      <Card className="widget-card expense-card animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <div className="widget-icon danger">
          <TrendingDown size={24} />
        </div>
        <div className="widget-info">
          <div className="widget-content">
            <p className="widget-label">Total Expense</p>
            <h3 className="widget-value glowing-red">{loading ? '...' : formatVal(summary?.expense)}</h3>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SummaryWidgets;
