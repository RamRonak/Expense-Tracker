import React from 'react';
import Card from '../Card';
import { MoreHorizontal, ShieldOff, Eye } from 'lucide-react';
import './AdminStyles.css';

const dummyUsers = [
  { id: 'USR-01', name: 'John Doe', email: 'john@example.com', totalTxs: 142, status: 'Active' },
  { id: 'USR-02', name: 'Jane Smith', email: 'jane@example.com', totalTxs: 89, status: 'Active' },
  { id: 'USR-03', name: 'Bob Wilson', email: 'bob@example.com', totalTxs: 12, status: 'Suspended' },
  { id: 'USR-04', name: 'Alice Brown', email: 'alice@example.com', totalTxs: 456, status: 'Active' },
  { id: 'USR-05', name: 'Charlie Davis', email: 'charlie@example.com', totalTxs: 0, status: 'Pending' },
];

const UserManagementTable = () => {
  return (
    <Card 
      className="admin-table-card animate-fade-in" 
      title="User Management"
      style={{ animationDelay: '0.4s' }}
    >
      <div className="table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User ID</th>
              <th>Name & Email</th>
              <th>Total Txs</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {dummyUsers.map((user) => (
              <tr key={user.id}>
                <td className="font-mono text-muted">{user.id}</td>
                <td>
                  <div className="table-user-info">
                    <span className="fw-500">{user.name}</span>
                    <span className="text-xs text-muted">{user.email}</span>
                  </div>
                </td>
                <td>{user.totalTxs}</td>
                <td>
                  <span className={`status-badge ${user.status.toLowerCase()}`}>
                    {user.status}
                  </span>
                </td>
                <td>
                  <div className="table-actions">
                    <button className="action-btn" title="View Details">
                      <Eye size={16} />
                    </button>
                    <button className="action-btn danger" title="Suspend User">
                      <ShieldOff size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default UserManagementTable;
