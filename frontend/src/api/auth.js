import API from './axiosConfig'

export const register = (data) => API.post('/auth/register', data)
export const login = (data) => API.post('/auth/login', data)
export const getProfile = () => API.get('/auth/profile')
export const sendRegistrationOtp = (email) => API.post('/auth/register/send-otp', { email })
