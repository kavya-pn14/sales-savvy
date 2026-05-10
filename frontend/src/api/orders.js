import API from './axiosConfig'

export const placeOrder = (data) => API.post('/orders/place', data)
export const getMyOrders = () => API.get('/orders/my')
export const getOrder = (id) => API.get(`/orders/${id}`)
export const cancelOrder = (id) => API.put(`/orders/${id}/cancel`)
export const returnOrder = (id) => API.put(`/orders/${id}/return`)
export const exchangeOrder = (id) => API.put(`/orders/${id}/exchange`)
export const getAdminOrders = () => API.get('/admin/orders')
export const updateOrderStatus = (id, status) => API.put(`/admin/orders/${id}/status`, { status })
export const getAdminStats = () => API.get('/admin/stats')
export const getAdminUsers = () => API.get('/admin/users')
