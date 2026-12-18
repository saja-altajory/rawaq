import axios from 'axios'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

// تخزين  التوكن
export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY))
    } catch {
      return null
    }
  },
  save: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },
  setUser: (user) => localStorage.setItem(USER_KEY, JSON.stringify(user)),
  clear: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = storage.getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthRequest = error.config?.url?.startsWith('/auth/login')
    if (error.response?.status === 401 && !isAuthRequest && storage.getToken()) {
      storage.clear()
      window.dispatchEvent(new Event('auth:expired'))
    }
    return Promise.reject(error)
  }
)

export const getErrorMessage = (error, fallback = 'حدث خطأ غير متوقع، حاول مرة أخرى') => {
  if (error.response?.data?.message) return error.response.data.message
  if (error.request && !error.response) return 'تعذّر الاتصال بالخادم، تأكد أن السيرفر يعمل'
  return fallback
}

export default api
