import React, { useState, useEffect } from 'react';
import { X, List } from 'lucide-react';
import { getAdminTransactions } from '../../services/api';
import Card from '../Card';
import './AdminUserDetailModal.css';

const AdminUserDetailModal = ({ user, onClose }) => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ count: 0, income: 0, expense: 0 });

  useEffect(() => {
    if (!user) return;
    
    const fetchUserTransactions = async () => {
      setLoading(true);
      try {
        const res = await getAdminTransactions(`userId=${user._id}&limit=100`);
        if (res.success) {
          setTransactions(res.transactions);
          
          let income = 0;
          let expense = 0;
          res.transactions.forEach(tx => {
            if (tx.type === 'income') income += tx.amount;
            else if (tx.type === 'expense') expense += tx.amount;
          });
          
          setStats({ count: res.total || res.transactions.length, income, expense });
        }
      } catch (err) {
        console.error('Failed to fetch user details:', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserTransactions();
  }, [user]);

  if (!user) return null;

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-modal-content" onClick={e => e.stopPropagation()}>
        <div className="admin-modal-header">
          <div className="admin-modal-user-info">
            <div className="admin-modal-avatar">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontSize: '1.25rem', margin: '0 0 0.25rem 0' }}>{user.name}</h2>
              <div className="text-muted" style={{ fontSize: '0.9rem' }}>{user.email}</div>
              <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span className={`status-pill ${user.status === 'active' ? 'status-active' : 'status-inactive'}`}>
                  {user.status === 'active' ? 'Active Account' : 'Suspended'}
                </span>
                <span className="text-muted text-xs">Since {new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
          <button className="admin-modal-close-btn" onClick={onClose} title="Close Details">
            <X size={20} />
          </button>
        </div>
        
        <div className="admin-modal-body">
          <div className="admin-user-stats">
            <Card style={{ padding: '1.25rem', background: 'var(--bg-slate)', border: 'none' }}>
              <div className="text-muted text-xs uppercase" style={{ marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Total Transactions</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 600 }}>{loading ? '...' : stats.count}</div>
            </Card>
            <Card style={{ padding: '1.25rem', background: 'var(--bg-slate)', border: 'none' }}>
              <div className="text-muted text-xs uppercase" style={{ marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Total Income</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 600, color: 'var(--accent-green)' }}>
                {loading ? '...' : `₹${stats.income.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </div>
            </Card>
            <Card style={{ padding: '1.25rem', background: 'var(--bg-slate)', border: 'none' }}>
              <div className="text-muted text-xs uppercase" style={{ marginBottom: '0.5rem', letterSpacing: '0.05em' }}>Total Expense</div>
              <div style={{ fontSize: '1.75rem', fontWeight: 600, color: 'var(--accent-red)' }}>
                {loading ? '...' : `₹${stats.expense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </div>
            </Card>
          </div>
          
          <div>
            <h3 className="admin-tx-list-title">
              <List size={18} className="text-muted" /> 
              Recent Transactions
            </h3>
            <div style={{ background: 'var(--bg-slate)', borderRadius: '12px', border: '1px solid var(--border-glass)', overflow: 'hidden' }}>
              <div style={{ maxHeight: '350px', overflowY: 'auto' }}>
                <table className="admin-detail-table">
                  <thead style={{ position: 'sticky', top: 0, background: 'var(--bg-slate)', zIndex: 1, boxShadow: '0 1px 0 var(--border-glass)' }}>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Date</th>
                      <th style={{ textAlign: 'right' }}>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan="4" style={{ textAlign:'center', padding:'3rem', color: 'var(--text-secondary)' }}>Gathering records...</td></tr>
                    ) : transactions.length === 0 ? (
                      <tr><td colSpan="4" style={{ textAlign:'center', padding:'3rem', color: 'var(--text-secondary)' }}>No transactions found for this user.</td></tr>
                    ) : (
                      transactions.map(tx => (
                        <tr key={tx._id} className="animate-fade-in">
                          <td style={{ fontWeight: 500 }}>{tx.title}</td>
                          <td><span className="category-badge">{tx.category}</span></td>
                          <td className="text-muted" style={{ fontSize: '0.9rem' }}>{new Date(tx.date).toLocaleDateString()}</td>
                          <td style={{ textAlign: 'right', fontWeight: 500, color: tx.type === 'income' ? 'var(--accent-green)' : 'var(--text-primary)' }}>
                            {tx.type === 'income' ? '+' : '-'}₹{Math.abs(tx.amount).toFixed(2)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminUserDetailModal;
