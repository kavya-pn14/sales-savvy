import API from './axiosConfig'

export const getCart = () => API.get('/cart')
export const addToCart = (productId, quantity) => API.post('/cart/add', { productId, quantity })
export const updateCartItem = (cartItemId, quantity) => API.put(`/cart/update/${cartItemId}`, { quantity })
export const removeCartItem = (cartItemId) => API.delete(`/cart/remove/${cartItemId}`)
export const clearCart = () => API.delete('/cart/clear')
