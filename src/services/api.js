// Central API base URL — points to the Express server
const BASE_URL = 'http://localhost:5000/api';

// Helper to get auth headers
const authHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

// Generic fetch wrapper
const request = async (endpoint, options = {}) => {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    headers: authHeaders(),
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

// ─── AUTH ────────────────────────────────────────────────────────────────────
export const registerUser = (body) =>
  request('/auth/register', { method: 'POST', body: JSON.stringify(body) });

export const loginUser = (body) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(body) });

export const adminLoginUser = (body) =>
  request('/auth/admin/login', { method: 'POST', body: JSON.stringify(body) });

export const getMe = () => request('/auth/me');

// ─── TRANSACTIONS ─────────────────────────────────────────────────────────────
export const getTransactions = (params = '') =>
  request(`/transactions?${params}`);

export const getTransactionSummary = (params = '') =>
  request(`/transactions/summary?${params}`);

export const getCategoryBreakdown = (params = '') =>
  request(`/transactions/category-breakdown?${params}`);

export const createTransaction = (body) =>
  request('/transactions', { method: 'POST', body: JSON.stringify(body) });

export const updateTransaction = (id, body) =>
  request(`/transactions/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const deleteTransaction = (id) =>
  request(`/transactions/${id}`, { method: 'DELETE' });

// ─── CATEGORIES ───────────────────────────────────────────────────────────────
export const getCategories = () => request('/categories');

export const createCategory = (body) =>
  request('/categories', { method: 'POST', body: JSON.stringify(body) });

export const updateCategory = (id, body) =>
  request(`/categories/${id}`, { method: 'PUT', body: JSON.stringify(body) });

export const deleteCategory = (id) =>
  request(`/categories/${id}`, { method: 'DELETE' });

// ─── USER PROFILE ─────────────────────────────────────────────────────────────
export const getUserProfile = () => request('/users/profile');

export const updateUserProfile = (body) =>
  request('/users/profile', { method: 'PUT', body: JSON.stringify(body) });

export const changePassword = (body) =>
  request('/users/password', { method: 'PUT', body: JSON.stringify(body) });

// ─── ADMIN ────────────────────────────────────────────────────────────────────
export const getAdminStats = () => request('/admin/stats');
export const getAdminUsers = () => request('/admin/users');

export const updateUserStatus = (id, status) =>
  request(`/admin/users/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });

export const updateUserRole = (id, role) =>
  request(`/admin/users/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) });

export const deleteAdminUser = (id) =>
  request(`/admin/users/${id}`, { method: 'DELETE' });

export const getAdminTransactions = (params = '') =>
  request(`/admin/transactions?${params}`);
