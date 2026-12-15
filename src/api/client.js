
import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
})

// Before every request: attach the token
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('cb_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// After every response: a 401 means log in again
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginCall = error.config?.url?.includes('/auth/login')

    if (error.response?.status === 401 && !isLoginCall) {
      localStorage.removeItem('cb_token')
      localStorage.removeItem('cb_user')
      window.location.href = '/login'
    }

    return Promise.reject(error)
  },
)

export default client
