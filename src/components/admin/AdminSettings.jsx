import React from 'react';
import Card from '../Card';
import Button from '../Button';
import './AdminStyles.css';

const AdminSettings = () => {
  return (
    <div className="admin-settings-grid animate-fade-in" style={{ animationDelay: '0.6s' }}>
      <Card title="Platform Settings">
        <form className="admin-form">
          <div className="input-group">
            <label>Platform Name</label>
            <input type="text" defaultValue="ExpenseTracker Pro" />
          </div>
          <div className="input-group">
            <label>Support Email</label>
            <input type="email" defaultValue="support@expensetracker.com" />
          </div>
          <div className="checkbox-group">
            <input type="checkbox" id="maintenance" />
            <label htmlFor="maintenance">Maintenance Mode</label>
            <p className="text-xs text-muted">Disables login for non-admin users.</p>
          </div>
          <Button type="button" variant="primary" className="mt-4">
            Save Platform Settings
          </Button>
        </form>
      </Card>

      <Card title="Expense Categories Management">
        <div className="categories-list">
          <div className="category-item">
            <span>Food & Dining</span>
            <button className="text-muted btn-ghost">Edit</button>
          </div>
          <div className="category-item">
            <span>Transportation</span>
            <button className="text-muted btn-ghost">Edit</button>
          </div>
          <div className="category-item">
            <span>Housing</span>
            <button className="text-muted btn-ghost">Edit</button>
          </div>
          
          <Button type="button" variant="secondary" fullWidth className="mt-4">
            + Add New Category
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default AdminSettings;
