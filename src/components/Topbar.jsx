import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { Bell, Search, Menu } from 'lucide-react';
import { getUnreadCount } from '../services/notificationService';
import './Topbar.css';

const Topbar = ({ onMobileMenuClick }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    const loadCount = () => setUnreadCount(getUnreadCount());
    loadCount();
    window.addEventListener('et_notifications_updated', loadCount);
    return () => window.removeEventListener('et_notifications_updated', loadCount);
  }, []);

  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      const isAdmin = location.pathname.startsWith('/admin');
      const basePath = isAdmin ? '/admin/transactions' : '/transactions';
      if (searchQuery.trim()) {
        navigate(`${basePath}?search=${encodeURIComponent(searchQuery.trim())}`);
      } else {
        navigate(basePath);
      }
    }
  };

  return (
    <header className="topbar glass-panel">
      <div className="topbar-left">
        <button 
          className="mobile-menu-btn" 
          onClick={onMobileMenuClick}
          aria-label="Toggle mobile menu"
        >
          <Menu size={24} />
        </button>
        <div className="search-bar">
          <Search size={18} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search transactions..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
        </div>
      </div>
      
      <div className="topbar-right">
        <button 
          className="notification-btn" 
          onClick={() => navigate('/notifications')}
          title="Notifications"
        >
          <Bell size={20} />
          {unreadCount > 0 && <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
        </button>
      </div>
    </header>
  );
};

export default Topbar;
