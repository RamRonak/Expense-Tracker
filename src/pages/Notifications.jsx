import React, { useState, useEffect } from 'react';
import Card from '../components/Card';
import Button from '../components/Button';
import { Bell, ArrowUpCircle, ArrowDownCircle, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { getNotifications, markAllAsRead } from '../services/notificationService';
import './Notifications.css';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const loadNotifs = () => setNotifications(getNotifications());
    loadNotifs();
    window.addEventListener('et_notifications_updated', loadNotifs);
    return () => window.removeEventListener('et_notifications_updated', loadNotifs);
  }, []);

  const handleMarkAllRead = () => {
    markAllAsRead();
  };

  const getIconForType = (type) => {
    switch (type) {
      case 'alert': return AlertTriangle;
      case 'income': return ArrowUpCircle;
      case 'expense': return ArrowDownCircle;
      case 'success': return CheckCircle;
      default: return Info;
    }
  };

  return (
    <div className="notifications-page-container">
      <div className="page-header animate-fade-in">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="page-subtitle text-muted">Stay updated on your system alerts and financial activities.</p>
        </div>
        <div className="header-actions">
          <Button variant="secondary" icon={<Bell size={16} />} onClick={handleMarkAllRead}>Mark all as read</Button>
        </div>
      </div>

      <div className="notifications-list">
        {notifications.length === 0 ? (
          <div className="text-center text-muted" style={{ padding: '3rem' }}>
            No notifications yet. Add a transaction to see notifications here.
          </div>
        ) : (
          notifications.map((notification, index) => {
            const Icon = getIconForType(notification.type);
            const timeStr = new Date(notification.time).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short'
            });
            
            return (
              <Card 
                key={notification.id} 
                className={`notification-item animate-fade-in ${notification.read ? 'read' : 'unread'}`}
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="notification-content">
                  <div className={`notification-icon ${notification.type}`}>
                    <Icon size={20} />
                  </div>
                  <div className="notification-details">
                    <div className="notification-header">
                      <h3 className="notification-title">{notification.title}</h3>
                      <span className="notification-time">{timeStr}</span>
                    </div>
                    <p className="notification-message">{notification.message}</p>
                  </div>
                  {!notification.read && <div className="unread-dot"></div>}
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};

export default Notifications;
