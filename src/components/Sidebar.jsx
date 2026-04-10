import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Receipt, BarChart2, Settings, X,
  LayoutGrid, Users, FileBarChart2, Activity, Cog, LogOut,
} from 'lucide-react';
import './Sidebar.css';

const Sidebar = ({ mode = 'client', onMobileClose, isMobileOpen }) => {
  const navigate = useNavigate();
  
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  
  useEffect(() => {
    const handleProfileUpdate = () => {
      setUser(JSON.parse(localStorage.getItem('user') || '{}'));
    };
    window.addEventListener('user-profile-updated', handleProfileUpdate);
    return () => window.removeEventListener('user-profile-updated', handleProfileUpdate);
  }, []);

  const userName = user.name || 'User Name';
  const initialLetter = userName.charAt(0).toUpperCase();

  const navLinkClass = ({ isActive }) =>
    `sidebar-link ${isActive ? 'active' : ''}`;

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    navigate(mode === 'admin' ? '/admin/login' : '/login');
  };

  const isAdmin = mode === 'admin';

  return (
    <>
      <div
        className={`mobile-overlay ${isMobileOpen ? 'show' : ''}`}
        onClick={onMobileClose}
      />

      <aside className={`sidebar ${isMobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-header">
          <div className="logo">
            <div className="logo-icon">ET</div>
            <span className="logo-text">{isAdmin ? 'Admin Panel' : 'ExpenseTracker'}</span>
          </div>
          <button className="mobile-close-btn" onClick={onMobileClose}>
            <X size={24} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {isAdmin ? (
            <>
              <p className="nav-section-label">Navigation</p>
              <ul className="nav-list">
                <li><NavLink to="/admin" end className={navLinkClass}><LayoutGrid size={20} /><span>Overview</span></NavLink></li>
                <li><NavLink to="/admin/users" className={navLinkClass}><Users size={20} /><span>Users</span></NavLink></li>
                <li><NavLink to="/admin/reports" className={navLinkClass}><FileBarChart2 size={20} /><span>Reports</span></NavLink></li>
                <li><NavLink to="/admin/activity" className={navLinkClass}><Activity size={20} /><span>Activity Log</span></NavLink></li>
                <li><NavLink to="/admin/settings" className={navLinkClass}><Cog size={20} /><span>System Settings</span></NavLink></li>
              </ul>
            </>
          ) : (
            <>
              <p className="nav-section-label">Main</p>
              <ul className="nav-list">
                <li><NavLink to="/dashboard" className={navLinkClass}><LayoutDashboard size={20} /><span>Dashboard</span></NavLink></li>
                <li><NavLink to="/transactions" className={navLinkClass}><Receipt size={20} /><span>Transactions</span></NavLink></li>
                <li><NavLink to="/analytics" className={navLinkClass}><BarChart2 size={20} /><span>Analytics</span></NavLink></li>
                <li><NavLink to="/settings" className={navLinkClass}><Settings size={20} /><span>Settings</span></NavLink></li>
              </ul>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div className="user-profile-mini">
            <div className="avatar">
              {isAdmin ? 'A' : (
                user.avatar ? (
                  <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                ) : (
                  initialLetter
                )
              )}
            </div>
            <div className="user-info">
              <span className="user-name">{isAdmin ? 'Admin' : userName}</span>
              <span className="user-role">{isAdmin ? 'Administrator' : 'Premium User'}</span>
            </div>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

