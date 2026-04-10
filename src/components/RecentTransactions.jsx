import React from 'react';
import { Link } from 'react-router-dom';
import Card from './Card';
import { ShoppingCart, Coffee, Car, Home, Smartphone, Plus, CreditCard, Activity, Briefcase, ChevronRight } from 'lucide-react';
import './RecentTransactions.css';

const getIconForCategory = (categoryName) => {
  const cat = categoryName.toLowerCase();
  if (cat.includes('food') || cat.includes('dining') || cat.includes('restaurant')) return Coffee;
  if (cat.includes('transport') || cat.includes('ride') || cat.includes('car')) return Car;
  if (cat.includes('shopping') || cat.includes('grocery')) return ShoppingCart;
  if (cat.includes('util') || cat.includes('internet') || cat.includes('phone')) return Smartphone;
  if (cat.includes('rent') || cat.includes('housing') || cat.includes('home')) return Home;
  if (cat.includes('salary') || cat.includes('freelance') || cat.includes('work')) return Briefcase;
  return Activity; // generic fallback
};

const RecentTransactions = ({ transactions = [], loading }) => {
  return (
    <Card 
      className="transactions-card animate-fade-in" 
      title="Recent Transactions"
      action={<Link to="/transactions" className="btn-ghost" style={{ fontSize: '0.875rem' }}>View All <ChevronRight size={14} style={{marginLeft: 4}}/></Link>}
      style={{ animationDelay: '0.5s', height: '100%' }}
    >
      <div className="transactions-list">
        {loading ? (
          <div className="text-muted" style={{ padding: '2rem', textAlign: 'center' }}>Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="text-muted" style={{ padding: '2rem', textAlign: 'center' }}>No recent transactions.</div>
        ) : (
          transactions.map((tx) => {
            const isIncome = tx.type === 'income';
            const IconComponent = getIconForCategory(tx.category);
            const dateStr = new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
            
            return (
              <div key={tx._id} className="transaction-item">
                <div className="tx-left">
                  <div className={`tx-icon ${isIncome ? 'income-icon' : 'expense-icon'}`}>
                    <IconComponent size={20} />
                  </div>
                  <div className="tx-details">
                    <h4 className="tx-title">{tx.title}</h4>
                    <p className="tx-meta">{tx.category} • {dateStr}</p>
                  </div>
                </div>
                <div className="tx-right">
                  <span className={`tx-amount ${isIncome ? 'positive' : 'negative'}`}>
                    {isIncome ? '+' : '-'}₹{Math.abs(tx.amount).toFixed(2)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
};

export default RecentTransactions;
