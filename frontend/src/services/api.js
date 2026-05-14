const API_URL = 'http://localhost:5000/api';

function getToken() {
    return localStorage.getItem('token');
}

function getHeaders(auth = true) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth) {
        const token = getToken();
        if (token) headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
}

async function request(endpoint, options = {}) {
    const res = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: getHeaders(options.auth !== false),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Error en la solicitud');
    return data;
}

// Auth
export const login = (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

export const register = (name, email, password, role) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, role }) });

// Products
export const getProducts = () => request('/products', { auth: false });
export const createProduct = (data) => request('/products', { method: 'POST', body: JSON.stringify(data) });
export const updateProduct = (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deleteProduct = (id) => request(`/products/${id}`, { method: 'DELETE' });

// Tables
export const getTables = () => request('/tables');
export const updateTableStatus = (id, status) =>
    request(`/tables/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
export const createTable = (number, capacity) =>
    request('/tables', { method: 'POST', body: JSON.stringify({ number, capacity }) });

// Reservations
export const createReservation = (table_id, reservation_date, reservation_time) =>
    request('/reservations', { method: 'POST', body: JSON.stringify({ table_id, reservation_date, reservation_time }) });
export const getMyReservations = () => request('/reservations/mine');
export const getAllReservations = () => request('/reservations');
export const cancelReservation = (id) => request(`/reservations/${id}/cancel`, { method: 'PUT' });

// Orders
export const createOrder = (table_id, items) =>
    request('/orders', { method: 'POST', body: JSON.stringify({ table_id, items }) });
export const getAllOrders = () => request('/orders');
export const getOrder = (id) => request(`/orders/${id}`);
export const updateOrderStatus = (id, status) =>
    request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });

// Invoices
export const generateInvoice = (order_id, tip_percentage) =>
    request('/invoices', { method: 'POST', body: JSON.stringify({ order_id, tip_percentage }) });
export const getInvoiceByOrder = (orderId) => request(`/invoices/order/${orderId}`);
export const getAllInvoices = () => request('/invoices');

// Reports
export const getDailySales = () => request('/reports/sales');
export const getTopProducts = () => request('/reports/top-products');
export const getLowStock = () => request('/reports/low-stock');
export const getSummary = () => request('/reports/summary');
