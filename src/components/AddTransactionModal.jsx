import React, { useState, useEffect } from 'react';
import { X, IndianRupee, Tag, Calendar, Type } from 'lucide-react';
import Card from './Card';
import Button from './Button';
import { createTransaction, updateTransaction, getCategories } from '../services/api';
import { addNotification } from '../services/notificationService';
import './AddTransactionModal.css';

const AddTransactionModal = ({ isOpen, onClose, onSuccess, initialData = null }) => {
  const [type, setType] = useState('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Populate data when editing
  useEffect(() => {
    if (initialData && isOpen) {
      setType(initialData.type || 'expense');
      setTitle(initialData.title || '');
      setAmount(initialData.amount || '');
      setCategory(initialData.category || '');
      setDate(initialData.date ? new Date(initialData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
    } else if (isOpen) {
      setType('expense');
      setTitle('');
      setAmount('');
      setCategory('');
      setDate(new Date().toISOString().split('T')[0]);
    }
  }, [initialData, isOpen]);

  // Fetch categories when modal opens
  useEffect(() => {
    if (isOpen) {
      const fetchCats = async () => {
        try {
          const res = await getCategories();
          if (res.success) setCategories(res.data);
        } catch (err) {
          console.error('Failed to load categories', err);
        }
      };
      fetchCats();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (initialData) {
        await updateTransaction(initialData._id, {
          title,
          amount: Number(amount),
          type,
          category,
          date,
        });
      } else {
        await createTransaction({
          title,
          amount: Number(amount),
          type,
          category,
          date,
        });
      }
      
      if (!initialData) {
        addNotification({
          title: type === 'income' ? 'Income Added' : 'Expense Recorded',
          message: `Successfully recorded ${title} for ₹${amount}.`,
          type: type === 'income' ? 'income' : 'expense'
        });
      } else {
        addNotification({
          title: 'Transaction Updated',
          message: `Your transaction "${title}" was updated successfully.`,
          type: 'info'
        });
      }

      // Reset form
      setTitle('');
      setAmount('');
      setCategory('');
      setDate(new Date().toISOString().split('T')[0]);
      setType('expense');
      
      if (onSuccess) onSuccess();
      else onClose();
    } catch (err) {
      setError(err.message || (initialData ? 'Failed to update transaction' : 'Failed to add transaction'));
    } finally {
      setLoading(false);
    }
  };

  // Filter categories based on transaction type (income vs expense)
  // If a category has type 'both', it shows in both tabs
  const filteredCategories = categories.filter(c => c.type === type || c.type === 'both');

  return (
    <div className="modal-overlay">
      <div className="modal-container animate-fade-in" style={{ animationDuration: '0.2s' }}>
        <Card className="modal-card">
          <div className="modal-header">
            <h3>{initialData ? 'Edit Transaction' : 'Add New Transaction'}</h3>
            <button className="close-btn" onClick={onClose} disabled={loading}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="modal-form">
            
            {/* Type Toggle */}
            <div className="type-toggle">
              <button 
                type="button"
                className={`toggle-btn expense ${type === 'expense' ? 'active' : ''}`}
                onClick={() => { setType('expense'); setCategory(''); }}
              >
                Expense
              </button>
              <button 
                type="button"
                className={`toggle-btn income ${type === 'income' ? 'active' : ''}`}
                onClick={() => { setType('income'); setCategory(''); }}
              >
                Income
              </button>
            </div>

            {error && <div className="auth-error" style={{marginBottom: 16}}><span>{error}</span></div>}

            <div className="input-group">
              <label>Title</label>
              <div className="input-wrapper">
                <Type className="input-icon" size={16} />
                <input 
                  type="text" 
                  placeholder="e.g. Weekly Groceries" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="input-group">
                <label>Amount</label>
                <div className="input-wrapper">
                  <IndianRupee className="input-icon" size={16} />
                  <input 
                    type="number" 
                    placeholder="0.00" 
                    step="0.01"
                    min="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label>Date</label>
                <div className="input-wrapper">
                  <Calendar className="input-icon" size={16} />
                  <input 
                    type="date" 
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="input-group">
              <label>Category</label>
              <div className="input-wrapper">
                <Tag className="input-icon" size={16} />
                <select 
                  value={category} 
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  <option value="" disabled hidden>Select category</option>
                  {filteredCategories.map(c => (
                    <option key={c._id} value={c.name}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="modal-actions">
              <Button variant="ghost" type="button" onClick={onClose} className="cancel-btn" disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Saving...' : (initialData ? 'Update Transaction' : 'Save Transaction')}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AddTransactionModal;
