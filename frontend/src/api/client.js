import axios from 'axios';

// During production (Render/Vercel deployment), backend API will be loaded from environment variable.
// In development, the Vite dev server proxies /api to http://localhost:8000.
const API_URL = import.meta.env.VITE_API_URL || '';

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const api = {
  // Products
  getProducts: () => client.get('/api/products/').then((r) => r.data),
  getProduct: (id) => client.get(`/api/products/${id}`).then((r) => r.data),
  createProduct: (data) => client.post('/api/products/', data).then((r) => r.data),
  updateProduct: (id, data) => client.put(`/api/products/${id}`, data).then((r) => r.data),
  deleteProduct: (id) => client.delete(`/api/products/${id}`).then((r) => r.data),

  // Customers
  getCustomers: () => client.get('/api/customers/').then((r) => r.data),
  getCustomer: (id) => client.get(`/api/customers/${id}`).then((r) => r.data),
  createCustomer: (data) => client.post('/api/customers/', data).then((r) => r.data),
  updateCustomer: (id, data) => client.put(`/api/customers/${id}`, data).then((r) => r.data),
  deleteCustomer: (id) => client.delete(`/api/customers/${id}`).then((r) => r.data),

  // Orders
  getOrders: () => client.get('/api/orders/').then((r) => r.data),
  getOrder: (id) => client.get(`/api/orders/${id}`).then((r) => r.data),
  createOrder: (data) => client.post('/api/orders/', data).then((r) => r.data),
  updateOrderStatus: (id, status) => client.put(`/api/orders/${id}/status`, { status }).then((r) => r.data),

  // Inventory
  getInventory: () => client.get('/api/inventory/').then((r) => r.data),
  getInventorySummary: () => client.get('/api/inventory/summary').then((r) => r.data),

  // Health
  getHealth: () => client.get('/api/health').then((r) => r.data),
};

export default client;
