import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import { ShoppingCart, Coffee, Car, Home, Smartphone, Plus, Filter, Download, Activity, Briefcase, Edit2 } from 'lucide-react';
import { getTransactions } from '../services/api';
import AddTransactionModal from '../components/AddTransactionModal';
import './Transactions.css';

const getIconForCategory = (categoryName) => {
  const cat = (categoryName || '').toLowerCase();
  if (cat.includes('food') || cat.includes('dining') || cat.includes('restaurant')) return Coffee;
  if (cat.includes('transport') || cat.includes('ride') || cat.includes('car')) return Car;
  if (cat.includes('shopping') || cat.includes('grocery')) return ShoppingCart;
  if (cat.includes('util') || cat.includes('internet') || cat.includes('phone')) return Smartphone;
  if (cat.includes('rent') || cat.includes('housing') || cat.includes('home')) return Home;
  if (cat.includes('salary') || cat.includes('freelance') || cat.includes('work')) return Briefcase;
  return Activity;
};

const Transactions = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';

  const [filter, setFilter] = useState('All');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFilterBar, setShowFilterBar] = useState(false);
  
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentEditData, setCurrentEditData] = useState(null);

  const fetchTxns = async () => {
    setLoading(true);
    try {
      let query = 'limit=100'; // Get up to 100 on this page
      if (filter === 'Income') query += '&type=income';
      if (filter === 'Expense') query += '&type=expense';
      if (searchQuery) query += `&search=${encodeURIComponent(searchQuery)}`;
      if (startDate) query += `&startDate=${startDate}`;
      if (endDate) query += `&endDate=${endDate}`;
      
      const res = await getTransactions(query);
      if (res.success) {
        setTransactions(res.transactions);
      }
    } catch (err) {
      console.error('Failed to load transactions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTxns();
  }, [filter, searchQuery, startDate, endDate]);

  const handleExportCSV = () => {
    if (!transactions.length) return;
    const headers = ['Transaction Name', 'Category', 'Date', 'Amount', 'Type', 'Receipt ID'];
    const csvRows = transactions.map(tx => {
      const dateStr = new Date(tx.date).toLocaleDateString();
      return `"${tx.title}","${tx.category}","${dateStr}","${Math.abs(tx.amount)}","${tx.type}","${tx._id.slice(-6).toUpperCase()}"`;
    });
    const csvContent = [headers.join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'expense_transactions.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEdit = (tx) => {
    setCurrentEditData(tx);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setCurrentEditData(null);
  };

  const handleModalSuccess = () => {
    handleModalClose();
    fetchTxns();
  };

  return (
    <div className="transactions-page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Transactions</h1>
          <p className="page-subtitle text-muted">View and manage your entire financial history.</p>
        </div>
        <div className="header-actions">
          <Button variant="secondary" icon={<Filter size={16} />} onClick={() => setShowFilterBar(!showFilterBar)}>Filter</Button>
          <Button variant="primary" icon={<Download size={16} />} onClick={handleExportCSV}>Export CSV</Button>
        </div>
      </div>

      {showFilterBar && (
        <Card className="filter-bar animate-fade-in" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem' }}>
          <div className="input-group" style={{ margin: 0, flex: 1 }}>
            <label style={{ fontSize: '0.8rem', marginBottom: '0.4rem' }}>Start Date</label>
            <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
          </div>
          <div className="input-group" style={{ margin: 0, flex: 1 }}>
            <label style={{ fontSize: '0.8rem', marginBottom: '0.4rem' }}>End Date</label>
            <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
          </div>
          <Button variant="secondary" style={{ marginTop: '1.4rem'}} onClick={() => { setStartDate(''); setEndDate(''); }}>Clear Dates</Button>
        </Card>
      )}

      <Card className="full-transactions-card animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="tx-tabs">
          <button className={`tx-tab ${filter === 'All' ? 'active' : ''}`} onClick={() => setFilter('All')}>All</button>
          <button className={`tx-tab ${filter === 'Income' ? 'active' : ''}`} onClick={() => setFilter('Income')}>Income</button>
          <button className={`tx-tab ${filter === 'Expense' ? 'active' : ''}`} onClick={() => setFilter('Expense')}>Expenses</button>
        </div>

        <div className="tx-table-wrapper">
          <table className="tx-table">
            <thead>
              <tr>
                <th>Transaction Name</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Receipt ID</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6" className="text-center text-muted" style={{padding: '2rem'}}>Loading transactions...</td></tr>
              ) : transactions.length === 0 ? (
                <tr><td colSpan="6" className="text-center text-muted" style={{padding: '2rem'}}>No transactions found.</td></tr>
              ) : (
                transactions.map((tx) => {
                  const isIncome = tx.type === 'income';
                  const Icon = getIconForCategory(tx.category);
                  const dateStr = new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                  
                  return (
                    <tr key={tx._id}>
                      <td>
                        <div className="tx-left">
                          <div className={`tx-icon ${isIncome ? 'income-icon' : 'expense-icon'}`}>
                            <Icon size={18} />
                          </div>
                          <span className="fw-500">{tx.title}</span>
                        </div>
                      </td>
                      <td>
                        <span className="category-badge">{tx.category}</span>
                      </td>
                      <td className="text-muted">{dateStr}</td>
                      <td>
                        <span className={`tx-amount ${isIncome ? 'positive' : 'negative'}`}>
                          {isIncome ? '+' : '-'}₹{Math.abs(tx.amount).toFixed(2)}
                        </span>
                      </td>
                      <td className="font-mono text-muted text-xs">{tx._id.slice(-6).toUpperCase()}</td>
                      <td className="text-right">
                        <button 
                          className="btn-icon text-muted" 
                          onClick={() => handleEdit(tx)}
                          title="Edit Transaction"
                          style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                        >
                          <Edit2 size={16} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <AddTransactionModal 
        isOpen={isModalOpen} 
        onClose={handleModalClose}
        onSuccess={handleModalSuccess}
        initialData={currentEditData}
      />
    </div>
  );
};

export default Transactions;
