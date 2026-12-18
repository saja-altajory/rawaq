import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api, { storage } from '../api/client'

const AuthContext = createContext(null)

export const homePath = (role) => (role === 'provider' ? '/admin' : '/client')

export function AuthProvider({ children }) {
  const [user, setUser] = useState(storage.getUser)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!storage.getToken()) {
      setUser(null)
      setReady(true)
      return
    }
    api
      .get('/auth/me')
      .then(({ data }) => {
        storage.setUser(data.data)
        setUser(data.data)
      })
      .catch(() => {
        storage.clear()
        setUser(null)
      })
      .finally(() => setReady(true))
  }, [])

  useEffect(() => {
    const onExpired = () => setUser(null)
    window.addEventListener('auth:expired', onExpired)
    return () => window.removeEventListener('auth:expired', onExpired)
  }, [])

  const login = useCallback(async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    storage.save(data.token, data.data)
    setUser(data.data)
    return data.data
  }, [])

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload)
    return data.data
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      //  لو فشل الطلب نمسح التوكن من البراوزر
    }
    storage.clear()
    setUser(null)
  }, [])

  const updateUser = useCallback((next) => {
    storage.setUser(next)
    setUser(next)
  }, [])

  return (
    <AuthContext.Provider value={{ user, ready, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
