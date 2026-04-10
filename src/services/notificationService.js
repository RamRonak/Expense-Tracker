// Utility to manage dynamic local notifications

export const getNotifications = () => {
  return JSON.parse(localStorage.getItem('et_notifications') || '[]');
};

export const addNotification = ({ title, message, type }) => {
  const notifications = getNotifications();
  const newNotification = {
    id: Date.now().toString(),
    title,
    message,
    type, // 'success', 'info', 'alert', 'error', 'income', 'expense'
    time: new Date().toISOString(),
    read: false
  };
  
  notifications.unshift(newNotification);
  localStorage.setItem('et_notifications', JSON.stringify(notifications));
  
  // Dispatch custom event to update Topbar and Notifications page instantly
  window.dispatchEvent(new Event('et_notifications_updated'));
};

export const markAllAsRead = () => {
  const notifications = getNotifications().map(n => ({ ...n, read: true }));
  localStorage.setItem('et_notifications', JSON.stringify(notifications));
  window.dispatchEvent(new Event('et_notifications_updated'));
};

export const getUnreadCount = () => {
  return getNotifications().filter(n => !n.read).length;
};
