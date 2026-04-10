import React, { useState, useEffect } from 'react';
import Card from '../../components/Card';
import Button from '../../components/Button';
import { Search, UserPlus, Shield, ShieldOff, Filter, MoreVertical, ToggleLeft, ToggleRight, Trash2, Eye } from 'lucide-react';
import { getAdminUsers, updateUserStatus, updateUserRole, deleteAdminUser } from '../../services/api';
import AdminUserDetailModal from '../../components/admin/AdminUserDetailModal';
import './AdminPages.css';

const statusColors = {
  Active: 'status-active',
  Inactive: 'status-inactive',
  Suspended: 'status-suspended',
  active: 'status-active',
  inactive: 'status-inactive',
  suspended: 'status-suspended',
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await getAdminUsers();
      if (res.success) setUsers(res.users);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleStatus = async (user) => {
    if (!window.confirm(`Are you sure you want to change status for ${user.name}?`)) return;
    try {
      const newStatus = user.status === 'active' ? 'suspended' : 'active';
      await updateUserStatus(user._id, newStatus);
      fetchUsers(); // Refresh
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleToggleRole = async (user) => {
    if (!window.confirm(`Are you sure you want to change the role for ${user.name}?`)) return;
    try {
      const newRole = user.role === 'admin' ? 'user' : 'admin';
      await updateUserRole(user._id, newRole);
      fetchUsers();
    } catch (err) {
      alert('Failed to update role');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Permanently delete user ${name}? This cannot be undone.`)) return;
    try {
      await deleteAdminUser(id);
      fetchUsers();
    } catch (err) {
      alert('Failed to delete user');
    }
  };

  const filtered = users.filter(u => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRoleAPI = roleFilter === 'All' ? true : u.role.toLowerCase() === roleFilter.toLowerCase();
    return matchesSearch && matchRoleAPI;
  });

  const activeCount = users.filter(u => u.status === 'active').length;
  const adminCount = users.filter(u => u.role === 'admin').length;
  const suspendedCount = users.filter(u => u.status === 'suspended').length;

  return (
    <div className="admin-page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle text-muted">{users.length} total registered users</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="admin-mini-stats animate-fade-in">
        {[
          { label: 'Total Users', value: loading ? '...' : users.length },
          { label: 'Active', value: loading ? '...' : activeCount },
          { label: 'Admins', value: loading ? '...' : adminCount },
          { label: 'Suspended', value: loading ? '...' : suspendedCount },
        ].map((s, i) => (
          <Card key={i} className="mini-stat-card" style={{ animationDelay: `${i * 0.1}s` }}>
            <span className="mini-stat-value">{s.value}</span>
            <span className="mini-stat-label text-muted">{s.label}</span>
          </Card>
        ))}
      </div>

      {/* Filter + Search */}
      <Card className="admin-filter-bar animate-fade-in">
        <div className="filter-bar-inner">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon-inner" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="admin-search-input"
            />
          </div>
          <div className="role-filters">
            {['All', 'Admin', 'User'].map(r => (
              <button key={r} className={`filter-chip ${roleFilter === r ? 'active' : ''}`} onClick={() => setRoleFilter(r)}>
                {r}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="admin-table-card animate-fade-in">
        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="text-center text-muted" style={{padding:'2rem'}}>Loading users...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="5" className="text-center text-muted" style={{padding:'2rem'}}>No users match your criteria.</td></tr>
              ) : (
                filtered.map((user, i) => {
                  const isSuspended = user.status === 'suspended';
                  return (
                    <tr key={user._id} style={{ animationDelay: `${i * 0.05}s` }} className="animate-fade-in">
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-small">{user.name.charAt(0).toUpperCase()}</div>
                          <div>
                            <div className="user-cell-name">{user.name}</div>
                            <div className="user-cell-email text-muted">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <button 
                          onClick={() => handleToggleRole(user)}
                          className={`role-badge ${user.role === 'admin' ? 'role-admin' : 'role-user'}`}
                          title="Click to toggle role"
                          style={{ cursor: 'pointer', border: 'none' }}
                        >
                          {user.role === 'admin' ? <Shield size={12} /> : null}
                          {user.role.toUpperCase()}
                        </button>
                      </td>
                      <td>
                        <span className={`status-pill ${statusColors[user.status] || 'status-inactive'}`}>
                          {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                        </span>
                      </td>
                      <td className="text-muted">{new Date(user.createdAt).toLocaleDateString()}</td>
                      <td>
                        <div className="action-btns">
                          <button 
                            className="icon-action-btn" 
                            title="View Details"
                            onClick={() => setSelectedUser(user)}
                          >
                            <Eye size={16} />
                          </button>
                          <button 
                            className="icon-action-btn" 
                            title={isSuspended ? "Reactivate User" : "Suspend User"}
                            onClick={() => handleToggleStatus(user)}
                          >
                            {isSuspended ? <ToggleLeft size={16} /> : <ToggleRight size={16} />}
                          </button>
                          <button 
                            className="icon-action-btn danger" 
                            title="Delete Permanently"
                            onClick={() => handleDelete(user._id, user.name)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {selectedUser && (
        <AdminUserDetailModal 
          user={selectedUser} 
          onClose={() => setSelectedUser(null)} 
        />
      )}
    </div>
  );
};

export default AdminUsers;
