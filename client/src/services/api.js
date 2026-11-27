import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const isAdminPath = window.location.pathname.startsWith('/admin');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = isAdminPath ? '/admin/login' : '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const getImageUrl = (path) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_URL}${path}`;
};

export default api;

export const authAPI = {
  register: (d) => api.post('/auth/register', d),
  login: (d) => api.post('/auth/login', d),
  adminLogin: (d) => api.post('/auth/admin/login', d),
  getMe: () => api.get('/auth/me'),
  updateProfile: (d) => api.put('/auth/profile', d),
};

export const menuAPI = {
  getCategories: () => api.get('/menu/categories'),
  getAllCategoriesAdmin: () => api.get('/menu/admin/categories'),
  createCategory: (d) => api.post('/menu/admin/categories', d),
  updateCategory: (id, d) => api.put(`/menu/admin/categories/${id}`, d),
  deleteCategory: (id) => api.delete(`/menu/admin/categories/${id}`),
  getItems: (p) => api.get('/menu/items', { params: p }),
  getItem: (id) => api.get(`/menu/items/${id}`),
  createItem: (d) => api.post('/menu/admin/items', d),
  updateItem: (id, d) => api.put(`/menu/admin/items/${id}`, d),
  deleteItem: (id) => api.delete(`/menu/admin/items/${id}`),
};

export const orderAPI = {
  createOrder: (d) => api.post('/orders', d),
  getMyOrders: (p) => api.get('/orders/my', { params: p }),
  getOrder: (id) => api.get(`/orders/${id}`),
  updateWhatsappStatus: (id) => api.patch(`/orders/${id}/whatsapp`),
  adminGetOrders: (p) => api.get('/orders/admin/all', { params: p }),
  adminUpdateStatus: (id, d) => api.patch(`/orders/admin/${id}/status`, d),
};

export const reservationAPI = {
  create: (d) => api.post('/reservations', d),
  getMy: () => api.get('/reservations/my'),
  cancel: (id) => api.patch(`/reservations/${id}/cancel`),
  adminGetAll: (p) => api.get('/reservations/admin/all', { params: p }),
  adminUpdateStatus: (id, d) => api.patch(`/reservations/admin/${id}/status`, d),
};

export const reviewAPI = {
  getApproved: () => api.get('/reviews'),
  submit: (d) => api.post('/reviews', d),
  getMy: () => api.get('/reviews/my'),
  adminGetAll: (p) => api.get('/reviews/admin/all', { params: p }),
  adminUpdate: (id, d) => api.patch(`/reviews/admin/${id}`, d),
  adminDelete: (id) => api.delete(`/reviews/admin/${id}`),
};

export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (d) => api.put('/settings/admin', d),
  addGallery: (d) => api.post('/settings/admin/gallery', d),
  deleteGallery: (id) => api.delete(`/settings/admin/gallery/${id}`),
};

export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  getCustomers: (p) => api.get('/admin/customers', { params: p }),
  getCustomerDetails: (id) => api.get(`/admin/customers/${id}`),
};
